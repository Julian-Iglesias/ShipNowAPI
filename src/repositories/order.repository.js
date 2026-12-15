import Order from "../models/order.model.js";

class OrderRepository {
  async getAll({ skip = 0, limit = 20 } = {}) {
    return Order.find().sort({ _id: -1 }).skip(skip).limit(limit).lean();
  }

  async getById(id) {
    return Order.findById(id).lean();
  }

  async create(data) {
    return Order.create(data);
  }

  async updateDetails(id, data) {
    return Order.findByIdAndUpdate(
      id,
      { $set: data },
      {
        returnDocument: "after",
        runValidators: true,
      },
    ).lean();
  }

  async updateStatus(id, expectedStatus, status) {
    const trackingEvent = {
      status,
      changedAt: new Date(),
    };

    return Order.findOneAndUpdate(
      {
        _id: id,
        status: expectedStatus,
      },
      {
        $set: {
          status,
        },
        $push: {
          trackingHistory: trackingEvent,
        },
      },
      {
        returnDocument: "after",
        runValidators: true,
      },
    ).lean();
  }

  async createMany(orders) {
    return Order.insertMany(orders, { ordered: true });
  }
}

export default new OrderRepository();
