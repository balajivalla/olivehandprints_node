import type {
  Request,
  Response,
  NextFunction,
} from "express";

import {
  addCartItemSchema,
  updateCartItemSchema,
  cartItemParamsSchema,
} from "../validators/cart.validator.js";

import {
  getCart,
  addCartItem,
  updateCartItem,
  removeCartItem,
  clearCart,
} from "../services/cart.service.js";

import { CommerceError } from "../utils/commerce-error.js";

// =====================================
// Retrieve authenticated customer ID
// =====================================

function getCustomerId(
  res: Response
): string {
  const user = res.locals.authUser as
    | {
        id: string;
        role: string;
      }
    | undefined;

  if (!user) {
    throw new CommerceError(
      401,
      "UNAUTHORIZED",
      "Authentication required."
    );
  }

  if (user.role !== "CUSTOMER") {
    throw new CommerceError(
      403,
      "FORBIDDEN",
      "Customer access required."
    );
  }

  return user.id;
}

// =====================================
// GET /api/cart
// =====================================

export async function index(
  _req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const userId = getCustomerId(res);

    const cart = await getCart(userId);

    return res.status(200).json({
      success: true,
      cart,
    });
  } catch (error) {
    next(error);
  }
}

// =====================================
// POST /api/cart/items
// =====================================

export async function create(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const validation =
      addCartItemSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,

        message: "Validation failed.",

        errors:
          validation.error.flatten(),
      });
    }

    const userId = getCustomerId(res);

    const cart = await addCartItem(
      userId,
      validation.data
    );

    return res.status(200).json({
      success: true,

      message:
        "Product added to cart successfully.",

      cart,
    });
  } catch (error) {
    next(error);
  }
}

// =====================================
// PATCH /api/cart/items/:itemId
// =====================================

export async function update(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const params =
      cartItemParamsSchema.safeParse(
        req.params
      );

    const validation =
      updateCartItemSchema.safeParse(
        req.body
      );

    if (!params.success) {
      return res.status(400).json({
        success: false,

        message: "Invalid cart item ID.",
      });
    }

    if (!validation.success) {
      return res.status(400).json({
        success: false,

        message: "Validation failed.",

        errors:
          validation.error.flatten(),
      });
    }

    const userId = getCustomerId(res);

    const cart = await updateCartItem(
      userId,

      params.data.itemId,

      validation.data.quantity
    );

    return res.status(200).json({
      success: true,

      message: "Cart updated successfully.",

      cart,
    });
  } catch (error) {
    next(error);
  }
}

// =====================================
// DELETE /api/cart/items/:itemId
// =====================================

export async function destroy(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const params =
      cartItemParamsSchema.safeParse(
        req.params
      );

    if (!params.success) {
      return res.status(400).json({
        success: false,

        message: "Invalid cart item ID.",
      });
    }

    const userId = getCustomerId(res);

    const cart = await removeCartItem(
      userId,

      params.data.itemId
    );

    return res.status(200).json({
      success: true,

      message:
        "Product removed from cart.",

      cart,
    });
  } catch (error) {
    next(error);
  }
}

// =====================================
// DELETE /api/cart
// =====================================

export async function clear(
  _req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const userId = getCustomerId(res);

    const cart = await clearCart(userId);

    return res.status(200).json({
      success: true,

      message: "Cart cleared successfully.",

      cart,
    });
  } catch (error) {
    next(error);
  }
}