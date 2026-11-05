import { Router } from "express";

import {
  register,
  login,
  refresh,
  logout,
  me,
  adminOnly,
} from "../controllers/auth.controller.js";

import {
  authenticate,
  authorizeRoles,
} from "../middleware/auth.middleware.js";

const router = Router();

// Public routes
router.post("/register", register);
router.post("/login", login);
router.post("/refresh", refresh);
router.post("/logout", logout);

// Authenticated routes
router.get("/me", authenticate, authorizeRoles("CUSTOMER"), me);

// Admin-only route
router.get(
  "/admin-only",
  authenticate,
  authorizeRoles("ADMIN"),
  adminOnly
);

export default router;