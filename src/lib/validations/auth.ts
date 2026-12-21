import { z } from "zod";

export const emailPasswordSchema = z.object({
  email: z.string().email("Format email tidak valid."),
  password: z.string().min(6, "Kata sandi minimal 6 karakter."),
});

export const magicLinkSchema = z.object({
  email: z.string().email("Format email tidak valid."),
});
