
import { z } from "zod";

const productImageSchema = z.object({
  imageUrl: z.string().url(),

  altText: z.string().max(255).optional(),

  isPrimary: z.boolean().optional(),

  sortOrder: z.number().int().min(0).optional(),
});

// Create product validation
export const createProductSchema = z.object({
  name: z.string().trim().min(2).max(200),

  description: z.string().optional(),

  shortDescription: z.string().max(500).optional(),

  brand: z.string().max(100).optional(),

  categoryId: z.string().uuid(),

  status: z
    .enum(["DRAFT", "ACTIVE", "ARCHIVED"])
    .optional(),

  isFeatured: z.boolean().optional(),

  images: z.array(productImageSchema).optional(),
});

// Update product validation
export const updateProductSchema =
  createProductSchema.partial();

// Supported sorting options
export const productSortSchema = z.enum([
  "newest",
  "oldest",
  "name_asc",
  "name_desc",
  "price_asc",
  "price_desc",
]);

// Optional boolean query parameters
const optionalBooleanQuery = z.preprocess(
  (value) => value === "" ? undefined : value,
  z
    .enum(["true", "false"])
    .transform((value) => value === "true")
    .optional()
);

// Optional price query parameters
const optionalPriceQuery = z.preprocess(
  (value) => {
    if (typeof value !== "string") {
      return value;
    }

    const trimmed = value.trim();

    if (trimmed === "") {
      return undefined;
    }

    return Number(trimmed);
  },
  z
    .number()
    .finite()
    .min(0)
    .max(99999999.99)
    .optional()
);

// Integer query parameter validation
const integerQuery = (
  defaultValue: number,
  maximum: number
) =>
  z.preprocess(
    (value) =>
      typeof value === "string" &&
      value.trim() !== ""
        ? Number(value)
        : value,
    z
      .number()
      .int()
      .min(1)
      .max(maximum)
      .default(defaultValue)
  );

// Product listing query validation
export const productQuerySchema = z
  .object({
    search: z.string().trim().max(200).optional(),

    categoryId: z.string().uuid().optional(),

    minPrice: optionalPriceQuery,

    maxPrice: optionalPriceQuery,

    featured: optionalBooleanQuery,

    inStock: optionalBooleanQuery,

    sort: productSortSchema.default("newest"),

    page: integerQuery(1, 100000),

    limit: integerQuery(12, 50),
  })
  .refine(
    (data) =>
      data.minPrice === undefined ||
      data.maxPrice === undefined ||
      data.minPrice <= data.maxPrice,
    {
      message:
        "Minimum price cannot exceed maximum price",
      path: ["maxPrice"],
    }
  );

// TypeScript types
export type CreateProductInput = z.infer<
  typeof createProductSchema
>;

export type UpdateProductInput = z.infer<
  typeof updateProductSchema
>;

export type ProductQueryInput = z.infer<
  typeof productQuerySchema
>;

export type ProductSort = z.infer<
  typeof productSortSchema
>;