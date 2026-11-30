import type {
  Request,
  Response,
  NextFunction,
} from "express";

import {
  addWishlistItemSchema,
  wishlistItemParamsSchema,
} from "../validators/wishlist.validator.js";

import {
  getWishlist,
  addWishlistItem,
  removeWishlistItem,
  clearWishlist,
} from "../services/wishlist.service.js";

import { CommerceError } from "../utils/commerce-error.js";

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
// GET /api/wishlist
// =====================================

export async function index(
  _req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const wishlist = await getWishlist(
      getCustomerId(res)
    );

    return res.status(200).json({
      success: true,
      wishlist,
    });
  } catch (error) {
    next(error);
  }
}

// =====================================
// POST /api/wishlist/items
// =====================================

export async function create(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const validation =
      addWishlistItemSchema.safeParse(
        req.body
      );

    if (!validation.success) {
      return res.status(400).json({
        success: false,

        message: "Validation failed.",

        errors:
          validation.error.flatten(),
      });
    }

    const wishlist =
      await addWishlistItem(
        getCustomerId(res),

        validation.data.productId
      );

    return res.status(200).json({
      success: true,

      message:
        "Product added to wishlist.",

      wishlist,
    });
  } catch (error) {
    next(error);
  }
}

// =====================================
// DELETE /api/wishlist/items/:productId
// =====================================

export async function destroy(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const validation =
      wishlistItemParamsSchema.safeParse(
        req.params
      );

    if (!validation.success) {
      return res.status(400).json({
        success: false,

        message: "Invalid product ID.",
      });
    }

    const wishlist =
      await removeWishlistItem(
        getCustomerId(res),

        validation.data.productId
      );

    return res.status(200).json({
      success: true,

      message:
        "Product removed from wishlist.",

      wishlist,
    });
  } catch (error) {
    next(error);
  }
}

// =====================================
// DELETE /api/wishlist
// =====================================

export async function clear(
  _req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const wishlist =
      await clearWishlist(
        getCustomerId(res)
      );

    return res.status(200).json({
      success: true,

      message:
        "Wishlist cleared successfully.",

      wishlist,
    });
  } catch (error) {
    next(error);
  }
}