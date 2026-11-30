import { z } from "zod";

export const addCartItemSchema = z
  .object({
    productId: z.string().uuid(),

    variantId: z.string().uuid(),

    quantity: z
      .number()
      .int()
      .min(1)
      .max(1000),
  })
  .strict();

export const updateCartItemSchema = z
  .object({
    quantity: z
      .number()
      .int()
      .min(1)
      .max(1000),
  })
  .strict();

export const cartItemParamsSchema = z.object({
  itemId: z.string().uuid(),
});

export type AddCartItemInput = z.infer<
  typeof addCartItemSchema
>;

export type UpdateCartItemInput = z.infer<
  typeof updateCartItemSchema
>;