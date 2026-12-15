import deliveryRepository from "../repositories/delivery.repository.js";
import orderRepository from "../repositories/order.repository.js";
import userRepository from "../repositories/user.repository.js";
import orderService from "./order.service.js";

import {
  DELIVERY_STATUS,
  ORDER_STATUS,
  USER_ROLES,
} from "../constants/index.js";

import AppError from "../utils/AppError.js";
import { parsePagination } from "../utils/parsePagination.js";

const validId = (id) => typeof id === "string" && /^[0-9a-fA-F]{24}$/.test(id);

const allowedTransitions = {
  [DELIVERY_STATUS.ASSIGNED]: [DELIVERY_STATUS.IN_TRANSIT],

  [DELIVERY_STATUS.IN_TRANSIT]: [DELIVERY_STATUS.DELIVERED],

  [DELIVERY_STATUS.DELIVERED]: [],
};

class DeliveryService {
  async getAll(query = {}) {
    const { skip, limit } = parsePagination(query);

    return deliveryRepository.getAll({
      skip,
      limit,
    });
  }

  async getById(id) {
    if (!validId(id)) {
      throw new AppError("INVALID_DELIVERY_ID");
    }

    const delivery = await deliveryRepository.getById(id);

    if (!delivery) {
      throw new AppError("DELIVERY_NOT_FOUND");
    }

    return delivery;
  }

  async create(data) {
    const { order, courier } = data ?? {};

    if (!validId(order) || !validId(courier)) {
      throw new AppError("INVALID_DELIVERY_DATA");
    }

    const existingOrder = await orderRepository.getById(order);

    if (!existingOrder) {
      throw new AppError("ORDER_NOT_FOUND");
    }

    if (
      existingOrder.status === ORDER_STATUS.CANCELLED ||
      existingOrder.status === ORDER_STATUS.DELIVERED
    ) {
      throw new AppError("INVALID_DELIVERY_DATA");
    }

    const existingCourier = await userRepository.getById(courier);

    if (!existingCourier) {
      throw new AppError("USER_NOT_FOUND");
    }

    if (existingCourier.role !== USER_ROLES.COURIER) {
      throw new AppError("INVALID_COURIER_ROLE");
    }

    return deliveryRepository.create({
      order,
      courier,
      status: DELIVERY_STATUS.ASSIGNED,
      deliveredAt: null,
    });
  }

  async updateStatus(id, status) {
    if (!validId(id)) {
      throw new AppError("INVALID_DELIVERY_ID");
    }

    if (!Object.values(DELIVERY_STATUS).includes(status)) {
      throw new AppError("INVALID_DELIVERY_STATUS");
    }

    const currentDelivery = await this.getById(id);

    if (currentDelivery.status === status) {
      return currentDelivery;
    }

    const allowed = allowedTransitions[currentDelivery.status] ?? [];

    if (!allowed.includes(status)) {
      throw new AppError("INVALID_DELIVERY_STATUS");
    }

    const orderId = currentDelivery.order.toString();

    const order = await orderService.getById(orderId);

    if (
      order.status === ORDER_STATUS.CANCELLED ||
      order.status === ORDER_STATUS.DELIVERED
    ) {
      throw new AppError("INVALID_DELIVERY_STATUS");
    }

    let newOrderStatus;

    if (status === DELIVERY_STATUS.IN_TRANSIT) {
      newOrderStatus = ORDER_STATUS.IN_TRANSIT;
    }

    if (status === DELIVERY_STATUS.DELIVERED) {
      newOrderStatus = ORDER_STATUS.DELIVERED;
    }

    if (newOrderStatus) {
      await orderService.updateStatus(orderId, newOrderStatus);
    }

    const updatedDelivery = await deliveryRepository.updateStatus(
      id,
      currentDelivery.status,
      status,
    );

    if (updatedDelivery) {
      return updatedDelivery;
    }

    const latestDelivery = await this.getById(id);

    if (latestDelivery.status === status) {
      return latestDelivery;
    }

    throw new AppError("DELIVERY_STATUS_CONFLICT");
  }
}

export default new DeliveryService();
