import Delivery from "../models/delivery.model.js";

class DeliveryRepository {
  async getAll({ skip = 0, limit = 20 } = {}) {
    return Delivery.find().sort({ _id: -1 }).skip(skip).limit(limit).lean();
  }
  async getById(id) {
    return Delivery.findById(id).lean();
  }

  async create(data) {
    return Delivery.create(data);
  }

  async updateStatus(id, expectedStatus, status) {
    const updates = {
      status,
    };

    if (status === "DELIVERED") {
      updates.deliveredAt = new Date();
    }

    return Delivery.findOneAndUpdate(
      {
        _id: id,
        status: expectedStatus,
      },
      {
        $set: updates,
      },
      {
        returnDocument: "after",
        runValidators: true,
      },
    ).lean();
  }

  async createMany(deliveriesData) {
    return Delivery.insertMany(deliveriesData, {
      ordered: true,
    });
  }
}

export default new DeliveryRepository();
