import { getProductBySlug } from "../services/product.service.js";

import type { Request, Response, NextFunction, } from "express";

import {
  createProductSchema,
  updateProductSchema,
  productQuerySchema,
} from "../validators/product.validator.js";

import {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
  updateProductStatus,
  deleteProduct,
} from "../services/product.service.js";

export const create = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const validation = createProductSchema.safeParse(req.body);

    if (!validation.success) {
      res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: validation.error.flatten(),
      });
      return;
    }

    const product = await createProduct(validation.data);

    res.status(201).json({
      success: true,
      message: "Product created successfully",
      product,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "";

    if (message === "INVALID_CATEGORY") {
      res.status(400).json({
        success: false,
        message: "Selected category does not exist or is inactive",
      });
      return;
    }

    console.error("Create product error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to create product",
    });
  }
};

export const index = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const validation = productQuerySchema.safeParse(req.query);

    if (!validation.success) {
      res.status(400).json({
        success: false,
        message: "Invalid product filters",
        errors: validation.error.flatten(),
      });
      return;
    }

    const result = await getProducts(validation.data);

    res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    console.error("Get products error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to retrieve products",
    });
  }
};

export const show = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const product = await getProductById(
      req.params.id as string
    );

    if (!product) {
      res.status(404).json({
        success: false,
        message: "Product not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      product,
    });
  } catch (error) {
    console.error("Get product error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to retrieve product",
    });
  }
};

export const showBySlug = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const slug = req.params.slug;

    if (
      typeof slug !== "string" ||
      !slug.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Product slug is required",
      });
    }

    const product = await getProductBySlug(slug.trim());

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: product,
    });
  } catch (error) {
    next(error);
  }
};

export const update = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const validation = updateProductSchema.safeParse(req.body);

    if (!validation.success) {
      res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: validation.error.flatten(),
      });
      return;
    }

    const product = await updateProduct(
      req.params.id as string,
      validation.data
    );

    res.status(200).json({
      success: true,
      message: "Product updated successfully",
      product,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "";

    if (message === "PRODUCT_NOT_FOUND") {
      res.status(404).json({
        success: false,
        message: "Product not found",
      });
      return;
    }
    
    if (message === "INVALID_CATEGORY") {
      res.status(400).json({
        success: false,
        message: "Selected category does not exist or is inactive",
      });
      return;
    }

    console.error("Update product error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to update product",
    });
  }
};

export const changeStatus = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const schema = (await import("zod")).z.object({
      status: (await import("zod")).z.enum([
        "DRAFT",
        "ACTIVE",
        "ARCHIVED",
      ]),
    });

    const validation = schema.safeParse(req.body);

    if (!validation.success) {
      res.status(400).json({
        success: false,
        message: "Invalid product status",
      });
      return;
    }

    const product = await updateProductStatus(
      req.params.id as string,
      validation.data.status
    );

    res.status(200).json({
      success: true,
      message: "Product status updated successfully",
      product,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "";

    if (message === "PRODUCT_NOT_FOUND") {
      res.status(404).json({
        success: false,
        message: "Product not found",
      });
      return;
    }

    console.error("Product status error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to update product status",
    });
  }
};

export const destroy = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    await deleteProduct(req.params.id as string);

    res.status(200).json({
      success: true,
      message: "Product archived successfully",
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "";

    if (message === "PRODUCT_NOT_FOUND") {
      res.status(404).json({
        success: false,
        message: "Product not found",
      });
      return;
    }

    console.error("Delete product error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to archive product",
    });
  }
};