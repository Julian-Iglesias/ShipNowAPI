
import Product from "../models/product.model.js";

class ProductRepository {
  async getAll({ status, skip = 0, limit = 20 } = {}) {
    const query = {};

    if (status) {
      query.status = status;
    }

    return Product.find(query)
      .select("name description price stock status createdAt")
      .sort({ _id: -1 })
      .skip(skip)
      .limit(limit)
      .lean();
  }

  async getById(id) {
    return Product.findById(id);
  }

  async create(productData) {
    return Product.create(productData);
  }
}

export default new ProductRepository();
