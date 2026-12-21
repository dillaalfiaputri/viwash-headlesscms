import { z } from "zod";

export const orderStatusSchema = z.enum([
  "antri",
  "dicuci",
  "setrika",
  "siap_diambil",
  "selesai",
]);

export const createOrderSchema = z.object({
  service_id: z.string().uuid("Layanan tidak valid."),
  weight_or_qty: z.coerce
    .number({ invalid_type_error: "Berat/jumlah harus berupa angka." })
    .positive("Berat/jumlah harus lebih dari 0.")
    .max(500, "Maksimal 500 kg/pcs per pesanan."),
  notes: z
    .string()
    .max(300, "Catatan maksimal 300 karakter.")
    .optional()
    .transform((v) => (v && v.trim().length > 0 ? v.trim() : null)),
  tag_ids: z.array(z.string().uuid()).optional().default([]),
});

export const updateOrderStatusSchema = z.object({
  status: orderStatusSchema,
  notes: z.string().max(300, "Catatan maksimal 300 karakter.").optional(),
});

export type CreateOrderInput = z.infer<typeof createOrderSchema>;
export type UpdateOrderStatusInput = z.infer<typeof updateOrderStatusSchema>;
