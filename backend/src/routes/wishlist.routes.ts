import { Router } from "express";

import {
  index,
  create,
  destroy,
  clear,
} from "../controllers/wishlist.controller.js";

import {
  authenticate,
  authorizeRoles,
} from "../middleware/auth.middleware.js";

const router = Router();

router.use((_req, res, next) => {
  res.setHeader(
    "Cache-Control",
    "private, no-store"
  );

  next();
});

router.use(
  authenticate,
  authorizeRoles("CUSTOMER")
);

router.get("/", index);

router.post("/items", create);

router.delete(
  "/items/:productId",
  destroy
);

router.delete("/", clear);

export default router;