import deliveryService from "../services/delivery.service.js";
import logger from "../config/logger.js";

class DeliveryController {
  async getAll(req, res, next) {
    try {
      const deliveries = await deliveryService.getAll(req.query);

      return res.status(200).json(deliveries);
    } catch (error) {
      next(error);
    }
  }

  async getById(req, res, next) {
    try {
      const delivery = await deliveryService.getById(req.params.id);

      return res.status(200).json(delivery);
    } catch (error) {
      next(error);
    }
  }

  async create(req, res, next) {
    try {
      const delivery = await deliveryService.create(req.body);

      logger.info(`Entrega creada: ${delivery._id}`);

      return res.status(201).json(delivery);
    } catch (error) {
      next(error);
    }
  }

  async updateStatus(req, res, next) {
    try {
      const delivery = await deliveryService.updateStatus(
        req.params.id,
        req.body?.status,
      );

      logger.info(
        `Estado de entrega actualizado: ${delivery._id} - ${delivery.status}`,
      );

      return res.status(200).json(delivery);
    } catch (error) {
      next(error);
    }
  }
}

export default new DeliveryController();
