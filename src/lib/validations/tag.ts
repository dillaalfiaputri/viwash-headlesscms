import { z } from "zod";

export const createTagSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Nama label minimal 2 karakter.")
    .max(40, "Nama label maksimal 40 karakter."),
  color: z
    .string()
    .regex(/^#([0-9A-Fa-f]{6})$/, "Warna harus dalam format hex (#RRGGBB).")
    .default("#0ea5e9"),
});

export type CreateTagInput = z.infer<typeof createTagSchema>;
