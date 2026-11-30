import { Router } from "express";

import {
  index,
  create,
  update,
  destroy,
  clear,
} from "../controllers/cart.controller.js";

import {
  authenticate,
  authorizeRoles,
} from "../middleware/auth.middleware.js";

const router = Router();

// Prevent caching customer-specific data
router.use((_req, res, next) => {
  res.setHeader(
    "Cache-Control",
    "private, no-store"
  );

  next();
});

// All cart routes require customer access
router.use(
  authenticate,
  authorizeRoles("CUSTOMER")
);

// Retrieve shopping cart
router.get("/", index);

// Add product to cart
router.post("/items", create);

// Update cart item quantity
router.patch("/items/:itemId", update);

// Remove cart item
router.delete("/items/:itemId", destroy);

// Clear entire shopping cart
router.delete("/", clear);

export default router;