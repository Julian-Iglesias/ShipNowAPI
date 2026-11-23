import User from "../models/user.model.js";

class UserRepository {
  async getAll({ skip = 0, limit = 20 } = {}) {
    return User.find()
      .select("name email role createdAt")
      .sort({ _id: -1 })
      .skip(skip)
      .limit(limit)
      .lean();
  }

  async getById(id) {
    return User.findById(id).select("name email role createdAt").lean();
  }

  async getByEmail(email) {
    return User.findOne({ email });
  }

  async create(userData) {
    return User.create(userData);
  }

  async createMany(usersData) {
    return User.insertMany(usersData, {
      ordered: true,
    });
  }
}

export default new UserRepository();
