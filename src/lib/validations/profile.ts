import { z } from "zod";

export const userRoleSchema = z.enum(["admin", "member"]);

export const updateProfileSchema = z.object({
  full_name: z
    .string()
    .trim()
    .min(2, "Nama lengkap minimal 2 karakter.")
    .max(100, "Nama lengkap maksimal 100 karakter."),
  phone: z
    .string()
    .trim()
    .regex(/^[0-9+\-\s()]{8,20}$/, "Nomor telepon tidak valid.")
    .optional()
    .nullable()
    .or(z.literal("").transform(() => null)),
  avatar_url: z
    .string()
    .url("URL avatar tidak valid.")
    .optional()
    .nullable()
    .or(z.literal("").transform(() => null)),
});

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
