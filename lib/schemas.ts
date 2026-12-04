import { z } from "zod";
import { isValidPhone } from "./utils";

export const adminLoginSchema = z.object({
  email: z.string().trim().email("Please enter a valid admin email."),
  password: z.string().min(1, "Password is required."),
});

export type AdminLoginValues = z.infer<typeof adminLoginSchema>;

export const cashGiftSchema = z.object({
  giverName: z
    .string()
    .trim()
    .min(2, "Please enter your full name (at least 2 characters).")
    .max(120, "Name must be 120 characters or fewer."),
  giverPhone: z
    .string()
    .trim()
    .refine(isValidPhone, "Please enter a valid phone number."),
  giverEmail: z
    .string()
    .trim()
    .refine(
      (v) => v === "" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v),
      "Please enter a valid email address or leave it blank."
    ),
  amount: z
    .string()
    .trim()
    .refine((v) => {
      const n = Number(v);
      return Number.isFinite(n) && n > 0 && n <= 1_000_000_000;
    }, "Please enter a valid gift amount greater than 0."),
  message: z
    .string()
    .trim()
    .max(1000, "Message must be 1000 characters or fewer."),
  website: z.string(),
});

export type CashGiftValues = z.infer<typeof cashGiftSchema>;

export const giftReserveSchema = z.object({
  giverName: z
    .string()
    .trim()
    .min(2, "Please enter your full name (at least 2 characters).")
    .max(120, "Name must be 120 characters or fewer."),
  giverPhone: z
    .string()
    .trim()
    .refine(isValidPhone, "Please enter a valid phone number."),
  giverEmail: z
    .string()
    .trim()
    .refine(
      (v) => v === "" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v),
      "Please enter a valid email address or leave it blank."
    ),
  deliveryMethod: z.enum(["bring", "deliver"]),
  note: z
    .string()
    .trim()
    .max(1000, "Note must be 1000 characters or fewer."),
  website: z.string(),
});

export type GiftReserveValues = z.infer<typeof giftReserveSchema>;

export const giftCategorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Category name must be at least 2 characters.")
    .max(60, "Category name must be 60 characters or fewer."),
});

export type GiftCategoryValues = z.infer<typeof giftCategorySchema>;

export const registryItemSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Gift title is required.")
    .max(160, "Title must be 160 characters or fewer."),
  category: z
    .string()
    .trim()
    .min(1, "Please select a category.")
    .max(60, "Category must be 60 characters or fewer."),
  priceEstimate: z
    .string()
    .trim()
    .refine(
      (v) => v === "" || (Number.isFinite(Number(v)) && Number(v) >= 0),
      "Price estimate must be a valid positive number."
    ),
  description: z
    .string()
    .trim()
    .max(500, "Description must be 500 characters or fewer."),
});

export type RegistryItemValues = z.infer<typeof registryItemSchema>;
