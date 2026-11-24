import { z } from "zod";

const productImageSchema = z.object({
  imageUrl: z.string().url("Enter a valid image URL"),
  altText: z.string().max(255).optional(),
  isPrimary: z.boolean().optional(),
  sortOrder: z.number().int().min(0).optional(),
});

export const createProductSchema = z.object({
  name: z.string().trim().min(2).max(200),

  description: z.string().optional(),

  shortDescription: z.string().max(500).optional(),

  brand: z.string().max(100).optional(),

  categoryId: z.string().uuid(),

  status: z.enum(["DRAFT", "ACTIVE", "ARCHIVED"]).optional(),

  isFeatured: z.boolean().optional(),

  images: z.array(productImageSchema).optional(),
});

export const updateProductSchema = createProductSchema.partial();

export const productQuerySchema = z.object({
  search: z.string().trim().max(200).optional(),

  categoryId: z.string().uuid().optional(),

  page: z.coerce.number().int().min(1).default(1),

  limit: z.coerce.number().int().min(1).max(50).default(12),
});

export type CreateProductInput = z.infer<
  typeof createProductSchema
>;

export type UpdateProductInput = z.infer<
  typeof updateProductSchema
>;