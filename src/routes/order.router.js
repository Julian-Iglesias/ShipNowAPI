import { Router } from "express";
import orderController from "../controllers/order.controller.js";

const router = Router();
router.get("/", (req, res, next) => orderController.getAll(req, res, next));
router.post("/", (req, res, next) => orderController.create(req, res, next));
router.get("/:id/tracking", (req, res, next) =>
  orderController.getTracking(req, res, next),
);
router.get("/:id", (req, res, next) => orderController.getById(req, res, next));
router.patch("/:id", (req, res, next) =>
  orderController.updateDetails(req, res, next),
);
router.patch("/:id/status", (req, res, next) =>
  orderController.updateStatus(req, res, next),
);
router.delete("/:id", (req, res, next) =>
  orderController.cancel(req, res, next)
);

export default router;
