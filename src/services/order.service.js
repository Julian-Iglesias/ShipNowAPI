import orderRepository from "../repositories/order.repository.js";
import userRepository from "../repositories/user.repository.js";
import { ORDER_STATUS, ORDER_PRIORITY } from "../constants/index.js";
import AppError from "../utils/AppError.js";
import { parsePagination } from "../utils/parsePagination.js";

const validId = (id) => typeof id === "string" && /^[0-9a-fA-F]{24}$/.test(id);

const allowedTransitions = {
  [ORDER_STATUS.PENDING]: [ORDER_STATUS.IN_TRANSIT, ORDER_STATUS.CANCELLED],

  [ORDER_STATUS.IN_TRANSIT]: [ORDER_STATUS.DELIVERED, ORDER_STATUS.CANCELLED],

  [ORDER_STATUS.DELIVERED]: [],
  [ORDER_STATUS.CANCELLED]: [],
};

class OrderService {
  async getAll(query = {}) {
    const { skip, limit } = parsePagination(query);

    return orderRepository.getAll({ skip, limit });
  }

  async getById(id) {
    if (!validId(id)) {
      throw new AppError("INVALID_ORDER_ID");
    }

    const order = await orderRepository.getById(id);

    if (!order) {
      throw new AppError("ORDER_NOT_FOUND");
    }

    return order;
  }

  async create(data) {
    const {
      user,
      description,
      total,
      priority = ORDER_PRIORITY.MEDIUM,
    } = data ?? {};

    if (
      !validId(user) ||
      typeof description !== "string" ||
      !description.trim() ||
      typeof total !== "number" ||
      !Number.isFinite(total) ||
      total < 0 ||
      !Object.values(ORDER_PRIORITY).includes(priority)
    ) {
      throw new AppError("INVALID_ORDER_DATA");
    }

    const existingUser = await userRepository.getById(user);

    if (!existingUser) {
      throw new AppError("USER_NOT_FOUND");
    }

    return orderRepository.create({
      user,
      description: description.trim(),
      total,
      priority,
      status: ORDER_STATUS.PENDING,

      trackingHistory: [
        {
          status: ORDER_STATUS.PENDING,
          changedAt: new Date(),
        },
      ],
    });
  }

  async updateDetails(id, data) {
    if (!validId(id)) {
      throw new AppError("INVALID_ORDER_ID");
    }

    if (!data || typeof data !== "object" || Array.isArray(data)) {
      throw new AppError("INVALID_ORDER_DATA");
    }

    const allowedFields = ["description", "total", "priority"];

    const receivedFields = Object.keys(data);

    if (
      receivedFields.length === 0 ||
      !receivedFields.every((field) => allowedFields.includes(field))
    ) {
      throw new AppError("INVALID_ORDER_DATA");
    }

    const updates = {};

    if (Object.hasOwn(data, "description")) {
      if (typeof data.description !== "string" || !data.description.trim()) {
        throw new AppError("INVALID_ORDER_DATA");
      }

      updates.description = data.description.trim();
    }

    if (Object.hasOwn(data, "total")) {
      if (
        typeof data.total !== "number" ||
        !Number.isFinite(data.total) ||
        data.total < 0
      ) {
        throw new AppError("INVALID_ORDER_DATA");
      }

      updates.total = data.total;
    }

    if (Object.hasOwn(data, "priority")) {
      if (!Object.values(ORDER_PRIORITY).includes(data.priority)) {
        throw new AppError("INVALID_ORDER_DATA");
      }

      updates.priority = data.priority;
    }

    const order = await orderRepository.updateDetails(id, updates);

    if (!order) {
      throw new AppError("ORDER_NOT_FOUND");
    }

    return order;
  }

  // Actualizar estado con control de concurrencia
  async updateStatus(id, status) {
    if (!validId(id)) {
      throw new AppError("INVALID_ORDER_ID");
    }
    if (!Object.values(ORDER_STATUS).includes(status)) {
      throw new AppError("INVALID_ORDER_STATUS");
    }

    const currentOrder = await this.getById(id);
    if (currentOrder.status === status) {
      return currentOrder;
    }

    const allowed = allowedTransitions[currentOrder.status] ?? [];
    if (!allowed.includes(status)) {
      throw new AppError("INVALID_ORDER_STATUS");
    }

    const updatedOrder = await orderRepository.updateStatus(
      id,
      currentOrder.status,
      status,
    );

    if (updatedOrder) {
      return updatedOrder;
    }
    const latestOrder = await this.getById(id);
    if (latestOrder.status === status) {
      return latestOrder;
    }
    throw new AppError("ORDER_STATUS_CONFLICT");
  }

  async getTracking(id) {
    const order = await this.getById(id);

    return {
      orderId: order._id,
      currentStatus: order.status,
      trackingHistory: order.trackingHistory ?? [],
    };
  }

  async cancel(id) {
    return this.updateStatus(id, ORDER_STATUS.CANCELLED);
  }
}

export default new OrderService();
