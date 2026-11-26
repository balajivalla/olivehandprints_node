import { z } from "zod";

// Customer registration schema
export const registerSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(
        2,
        "Name must contain at least 2 characters"
      )
      .max(
        100,
        "Name cannot exceed 100 characters"
      ),

    email: z
      .string()
      .trim()
      .email("Enter a valid email address")
      .toLowerCase(),

    password: z
      .string()
      .min(
        8,
        "Password must contain at least 8 characters"
      )
      .refine(
        (password) =>
          Buffer.byteLength(
            password,
            "utf8"
          ) <= 72,

        "Password cannot exceed 72 bytes"
      )
      .regex(
        /[A-Z]/,
        "Password must contain an uppercase letter"
      )
      .regex(
        /[a-z]/,
        "Password must contain a lowercase letter"
      )
      .regex(
        /[0-9]/,
        "Password must contain a number"
      ),

    phone: z
      .string()
      .trim()
      .regex(
        /^\+?[0-9]{10,15}$/,
        "Enter a valid phone number"
      )
      .optional(),
  })
  .strict();

// Customer and administrator login schema
export const loginSchema = z
  .object({
    email: z
      .string()
      .trim()
      .email("Enter a valid email address")
      .toLowerCase(),

    password: z
      .string()
      .min(
        1,
        "Password is required"
      )
      .refine(
        (password) =>
          Buffer.byteLength(
            password,
            "utf8"
          ) <= 72,

        "Password cannot exceed 72 bytes"
      ),
  })
  .strict();

// TypeScript types
export type RegisterInput = z.infer<
  typeof registerSchema
>;

export type LoginInput = z.infer<
  typeof loginSchema
>;