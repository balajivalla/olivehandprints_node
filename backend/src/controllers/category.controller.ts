import type { Request, Response } from "express";

import {
  createCategorySchema,
  updateCategorySchema,
} from "../validators/category.validator.js";

import {
  createCategory,
  getCategories,
  getCategoryById,
  updateCategory,
  deleteCategory,
} from "../services/category.service.js";

export const create = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const validation = createCategorySchema.safeParse(req.body);

    if (!validation.success) {
      res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: validation.error.flatten(),
      });
      return;
    }

    const category = await createCategory(validation.data);

    res.status(201).json({
      success: true,
      message: "Category created successfully",
      category,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "";

    if (
      [
        "PARENT_CATEGORY_NOT_FOUND",
        "NESTED_SUBCATEGORIES_NOT_ALLOWED",
      ].includes(message)
    ) {
      res.status(400).json({
        success: false,
        message,
      });
      return;
    }

    console.error("Create category error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to create category",
    });
  }
};

export const index = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const categories = await getCategories();

    res.status(200).json({
      success: true,
      categories,
    });
  } catch (error) {
    console.error("Get categories error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to retrieve categories",
    });
  }
};

export const show = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const category = await getCategoryById(
      req.params.id as string
    );

    if (!category) {
      res.status(404).json({
        success: false,
        message: "Category not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      category,
    });
  } catch (error) {
    console.error("Get category error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to retrieve category",
    });
  }
};

export const update = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const validation = updateCategorySchema.safeParse(req.body);

    if (!validation.success) {
      res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: validation.error.flatten(),
      });
      return;
    }

    const category = await updateCategory(
      req.params.id as string,
      validation.data
    );

    res.status(200).json({
      success: true,
      message: "Category updated successfully",
      category,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "";

    if (message === "CATEGORY_NOT_FOUND") {
      res.status(404).json({
        success: false,
        message: "Category not found",
      });
      return;
    }

    if (
      [
        "CATEGORY_CANNOT_BE_OWN_PARENT",
        "PARENT_CATEGORY_NOT_FOUND",
        "INVALID_PARENT_CATEGORY",
      ].includes(message)
    ) {
      res.status(400).json({
        success: false,
        message,
      });
      return;
    }

    console.error("Update category error:", error);

    if (message === "CATEGORY_HAS_CHILDREN") {
      res.status(409).json({
        success: false,

        message:
          "Cannot move a category containing subcategories under another category",
      });

      return;
    }

    res.status(500).json({
      success: false,
      message: "Unable to update category",
    });
  }
};

export const destroy = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    await deleteCategory(req.params.id as string);

    res.status(200).json({
      success: true,
      message: "Category deleted successfully",
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "";

    if (message === "CATEGORY_NOT_FOUND") {
      res.status(404).json({
        success: false,
        message: "Category not found",
      });
      return;
    }

    if (
      ["CATEGORY_HAS_PRODUCTS", "CATEGORY_HAS_CHILDREN"].includes(
        message
      )
    ) {
      res.status(409).json({
        success: false,
        message:
          "Cannot delete a category that has products or subcategories",
      });
      return;
    }

    console.error("Delete category error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to delete category",
    });
  }
};