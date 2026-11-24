import { Router } from "express";

import {
  create,
  index,
  show,
  showBySlug,
  update,
  changeStatus,
  destroy,
} from "../controllers/product.controller.js";

import {
  authenticate,
  authorizeRoles,
} from "../middleware/auth.middleware.js";

const router = Router();

// Public routes
router.get("/", index);
router.get("/:id", show);

// Admin-only routes
router.post(
  "/",
  authenticate,
  authorizeRoles("ADMIN"),
  create
);

router.put(
  "/:id",
  authenticate,
  authorizeRoles("ADMIN"),
  update
);

router.patch(
  "/:id/status",
  authenticate,
  authorizeRoles("ADMIN"),
  changeStatus
);

router.delete(
  "/:id",
  authenticate,
  authorizeRoles("ADMIN"),
  destroy
);

router.get("/slug/:slug", showBySlug);

export default router;