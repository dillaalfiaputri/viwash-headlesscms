import { z } from "zod";

export const emailPasswordSchema = z.object({
  email: z.string().email("Format email tidak valid."),
  password: z.string().min(6, "Kata sandi minimal 6 karakter."),
});

export const magicLinkSchema = z.object({
  email: z.string().email("Format email tidak valid."),
});

export const authCallbackQuerySchema = z.object({
  code: z.string().min(1, "Kode otorisasi tidak valid."),
  next: z
    .string()
    .optional()
    .default("/dashboard")
    .transform((val) =>
      val.startsWith("/") && !val.startsWith("//") ? val : "/dashboard"
    ),
});

export type EmailPasswordInput = z.infer<typeof emailPasswordSchema>;
export type MagicLinkInput = z.infer<typeof magicLinkSchema>;
export type AuthCallbackQueryInput = z.infer<typeof authCallbackQuerySchema>;

