import { z } from "zod";

export const createServiceSchema = z.object({
  name: z
    .string()
    .min(2, "Nama layanan minimal 2 karakter.")
    .max(80, "Nama layanan maksimal 80 karakter."),
  description: z.string().max(240, "Deskripsi maksimal 240 karakter.").optional(),
  unit: z.enum(["kg", "pcs"], {
    errorMap: () => ({ message: "Satuan harus 'kg' atau 'pcs'." }),
  }),
  price: z.coerce
    .number({ invalid_type_error: "Harga harus berupa angka." })
    .int("Harga harus bilangan bulat.")
    .positive("Harga harus lebih dari 0."),
  duration_hours: z.coerce
    .number({ invalid_type_error: "Durasi harus berupa angka." })
    .int()
    .positive("Durasi minimal 1 jam.")
    .max(336, "Durasi maksimal 14 hari (336 jam)."),
});

export type CreateServiceInput = z.infer<typeof createServiceSchema>;
