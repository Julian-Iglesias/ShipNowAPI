import { Router } from "express";
import deliveryController from "../controllers/delivery.controller.js";

const router = Router();

router.get("/", (req, res, next) => deliveryController.getAll(req, res, next));

router.post("/", (req, res, next) => deliveryController.create(req, res, next));

router.get("/:id", (req, res, next) =>
  deliveryController.getById(req, res, next),
);

router.patch("/:id/status", (req, res, next) =>
  deliveryController.updateStatus(req, res, next),
);

export default router;
