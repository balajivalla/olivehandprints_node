import { Router } from "express";

import {
  create,
  index,
  show,
  update,
  destroy,
} from "../controllers/category.controller.js";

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

router.delete(
  "/:id",
  authenticate,
  authorizeRoles("ADMIN"),
  destroy
);

export default router;