import { z } from "zod";

export const orderStatusSchema = z.enum([
  "menunggu_ditimbang",
  "antri",
  "dicuci",
  "setrika",
  "siap_diambil",
  "selesai",
]);

export const createCustomerOrderSchema = z.object({
  service_id: z.string().uuid("Layanan tidak valid."),
  customer_phone: z
    .string()
    .trim()
    .min(6, "Nomor HP minimal 6 digit.")
    .max(30, "Nomor HP maksimal 30 karakter."),
  notes: z
    .string()
    .max(300, "Catatan maksimal 300 karakter.")
    .optional()
    .transform((v) => (v && v.trim().length > 0 ? v.trim() : null)),
});

export const createOrderSchema = z.object({
  customer_name: z
    .string()
    .trim()
    .min(1, "Nama pelanggan wajib diisi.")
    .max(120, "Nama pelanggan maksimal 120 karakter."),
  customer_phone: z
    .string()
    .trim()
    .min(6, "Nomor HP tidak valid.")
    .max(30, "Nomor HP maksimal 30 karakter."),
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

export const updateOrderSchema = z.object({
  customer_name: z
    .string()
    .trim()
    .min(1, "Nama pelanggan wajib diisi.")
    .max(120, "Nama pelanggan maksimal 120 karakter."),
  customer_phone: z
    .string()
    .trim()
    .min(6, "Nomor HP tidak valid.")
    .max(30, "Nomor HP maksimal 30 karakter."),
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
});

export const updateOrderStatusSchema = z.object({
  status: orderStatusSchema,
  notes: z.string().max(300, "Catatan maksimal 300 karakter.").optional(),
});

export const orderIdSchema = z.string().uuid("ID pesanan tidak valid.");

export const orderFilterQuerySchema = z.object({
  search: z
    .string()
    .optional()
    .transform((v) => v?.trim() ?? ""),
  status: z
    .union([orderStatusSchema, z.literal("all"), z.literal("")])
    .optional()
    .catch("all")
    .transform((v) => (!v ? "all" : v)),
  page: z.coerce.number().int().min(1).optional().catch(1).default(1),
});

export const orderApiFilterQuerySchema = z.object({
  search: z
    .string()
    .max(60, "Kata kunci pencarian maksimal 60 karakter.")
    .optional()
    .transform((v) => v?.trim() ?? ""),
  status: z
    .union([orderStatusSchema, z.literal("all"), z.literal("")])
    .optional()
    .transform((v) => (!v ? "all" : v)),
  page: z.coerce
    .number({ invalid_type_error: "Parameter page harus berupa angka." })
    .int("Parameter page harus bilangan bulat.")
    .min(1, "Parameter page minimal 1.")
    .optional()
    .default(1),
});

export type CreateOrderInput = z.infer<typeof createOrderSchema>;
export type UpdateOrderInput = z.infer<typeof updateOrderSchema>;
export type UpdateOrderStatusInput = z.infer<typeof updateOrderStatusSchema>;
export type OrderFilterQueryInput = z.infer<typeof orderFilterQuerySchema>;
