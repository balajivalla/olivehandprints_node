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

// PUBLIC ROUTES

// Get all products
router.get(
  "/",
  index
);

// Get product by slug
router.get(
  "/slug/:slug",
  showBySlug
);

// Get product by ID
router.get(
  "/:id",
  show
);

// ADMINISTRATOR-ONLY ROUTES

// Create product
router.post(
  "/",
  authenticate,
  authorizeRoles("ADMIN"),
  create
);

// Update product
router.put(
  "/:id",
  authenticate,
  authorizeRoles("ADMIN"),
  update
);

// Update product status
router.patch(
  "/:id/status",
  authenticate,
  authorizeRoles("ADMIN"),
  changeStatus
);

// Archive product
router.delete(
  "/:id",
  authenticate,
  authorizeRoles("ADMIN"),
  destroy
);

export default router;