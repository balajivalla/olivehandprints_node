import { Router } from "express";

import {
  register,
  login,
  adminLogin,
  refresh,
  logout,
  me,
  adminOnly,
  customerOnly,
} from "../controllers/auth.controller.js";

import {
  authenticate,
  authorizeRoles,
} from "../middleware/auth.middleware.js";

const router = Router();

// PUBLIC AUTHENTICATION ROUTES

// Customer registration
router.post(
  "/register",
  register
);

// Customer login
router.post(
  "/login",
  login
);

// Administrator login
router.post(
  "/admin-login",
  adminLogin
);

// Refresh authentication session
router.post(
  "/refresh",
  refresh
);

// Logout
router.post(
  "/logout",
  logout
);

// AUTHENTICATED USER ROUTES

// Both customer and administrator
router.get(
  "/me",
  authenticate,
  me
);

// CUSTOMER-ONLY ROUTES

router.get(
  "/customer-only",
  authenticate,
  authorizeRoles("CUSTOMER"),
  customerOnly
);

// ADMINISTRATOR-ONLY ROUTES

router.get(
  "/admin-only",
  authenticate,
  authorizeRoles("ADMIN"),
  adminOnly
);

export default router;