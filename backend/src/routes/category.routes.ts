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

// PUBLIC ROUTES

router.get(
  "/",
  index
);

router.get(
  "/:id",
  show
);

// ADMINISTRATOR-ONLY ROUTES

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