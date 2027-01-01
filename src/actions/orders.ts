"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { ActionState } from "@/lib/action-state";
import {
  createCustomerOrderSchema,
  createOrderSchema,
  orderIdSchema,
  updateOrderSchema,
  updateOrderStatusSchema,
} from "@/lib/validations/order";
import { generateOrderCode } from "@/lib/utils";
import type { OrderStatus } from "@/types/database";

export type CreatedOrderReceipt = {
  id: string;
  order_code: string;
  total_price: number;
  due_at: string;
  customer_name: string;
  customer_phone: string;
  service_name: string;
  weight_or_qty: number;
  unit: string;
};

export async function createOrder(
  _prevState: ActionState<CreatedOrderReceipt>,
  formData: FormData
): Promise<ActionState<CreatedOrderReceipt>> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, message: "Silakan login terlebih dahulu." };
  }

  const rawTags = formData.getAll("tag_ids").map(String).filter(Boolean);

  const parsed = createOrderSchema.safeParse({
    customer_name: formData.get("customer_name") ?? "",
    customer_phone: formData.get("customer_phone") ?? "",
    service_id: formData.get("service_id"),
    weight_or_qty: formData.get("weight_or_qty"),
    notes: formData.get("notes") ?? undefined,
    tag_ids: rawTags,
  });

  if (!parsed.success) {
    return {
      success: false,
      message: "Periksa kembali data pesanan.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  // Ambil harga & durasi layanan dari DB (jangan percaya harga dari client)
  const { data: service, error: serviceErr } = await supabase
    .from("services")
    .select("id, name, unit, price, duration_hours")
    .eq("id", parsed.data.service_id)
    .single();

  if (serviceErr || !service) {
    return {
      success: false,
      message: "Layanan yang dipilih tidak ditemukan.",
    };
  }

  const totalPrice = Math.round(service.price * parsed.data.weight_or_qty);
  const dueAt = new Date(
    Date.now() + service.duration_hours * 60 * 60 * 1000
  ).toISOString();
  const orderCode = generateOrderCode();

  const { data: order, error: insertErr } = await supabase
    .from("orders")
    .insert({
      order_code: orderCode,
      customer_id: user.id,
      customer_name: parsed.data.customer_name,
      customer_phone: parsed.data.customer_phone,
      service_id: service.id,
      weight_or_qty: parsed.data.weight_or_qty,
      total_price: totalPrice,
      status: "antri",
      notes: parsed.data.notes,
      due_at: dueAt,
    })
    .select("id, order_code, total_price, due_at")
    .single();

  if (insertErr || !order) {
    return {
      success: false,
      message: "Gagal membuat pesanan. Silakan coba lagi.",
    };
  }

  if (parsed.data.tag_ids.length > 0) {
    await supabase.from("order_tags").insert(
      parsed.data.tag_ids.map((tag_id) => ({
        order_id: order.id,
        tag_id,
      }))
    );
  }

  revalidatePath("/dashboard");
  revalidatePath("/summary");
  return {
    success: true,
    message: `Pesanan ${order.order_code} berhasil dibuat.`,
    data: {
      id: order.id,
      order_code: order.order_code,
      total_price: order.total_price,
      due_at: order.due_at ?? dueAt,
      customer_name: parsed.data.customer_name,
      customer_phone: parsed.data.customer_phone,
      service_name: service.name,
      weight_or_qty: parsed.data.weight_or_qty,
      unit: service.unit,
    },
  };
}

export async function updateOrderDetails(
  orderId: string,
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const idParsed = orderIdSchema.safeParse(orderId);
  if (!idParsed.success) {
    return { success: false, message: "ID pesanan tidak valid." };
  }

  const parsed = updateOrderSchema.safeParse({
    customer_name: formData.get("customer_name") ?? "",
    customer_phone: formData.get("customer_phone") ?? "",
    service_id: formData.get("service_id"),
    weight_or_qty: formData.get("weight_or_qty"),
    notes: formData.get("notes") ?? undefined,
  });

  if (!parsed.success) {
    return {
      success: false,
      message: "Data koreksi belum valid.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return { success: false, message: "Tidak terautentikasi." };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (profile?.role !== "admin" && profile?.role !== "kasir") {
    return {
      success: false,
      message: "Akses ditolak. Hanya admin atau kasir yang dapat mengoreksi pesanan.",
    };
  }

  const { data: service } = await supabase
    .from("services")
    .select("price")
    .eq("id", parsed.data.service_id)
    .single();

  if (!service) {
    return { success: false, message: "Layanan tidak ditemukan." };
  }

  const totalPrice = Math.round(service.price * parsed.data.weight_or_qty);

  const { error } = await supabase
    .from("orders")
    .update({
      customer_name: parsed.data.customer_name,
      customer_phone: parsed.data.customer_phone,
      service_id: parsed.data.service_id,
      weight_or_qty: parsed.data.weight_or_qty,
      total_price: totalPrice,
      notes: parsed.data.notes,
    })
    .eq("id", idParsed.data);

  if (error) {
    return { success: false, message: "Gagal menyimpan koreksi pesanan." };
  }

  revalidatePath("/dashboard");
  revalidatePath(`/orders/${idParsed.data}`);
  revalidatePath("/summary");
  return { success: true, message: "Pesanan berhasil dikoreksi." };
}

export async function updateOrderStatus(
  orderId: string,
  status: OrderStatus
): Promise<ActionState<{ id: string; status: OrderStatus }>> {
  const idParsed = orderIdSchema.safeParse(orderId);
  if (!idParsed.success) {
    return {
      success: false,
      message: "ID pesanan tidak valid.",
    };
  }

  const parsed = updateOrderStatusSchema.safeParse({ status });
  if (!parsed.success) {
    return {
      success: false,
      message: "Status pesanan tidak valid.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, message: "Tidak terautentikasi." };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (profile?.role !== "admin" && profile?.role !== "kasir") {
    return {
      success: false,
      message: "Akses ditolak. Hanya admin atau kasir yang dapat memperbarui status pesanan.",
    };
  }

  // Ambil status saat ini untuk mencegah kembali ke 'menunggu_ditimbang' setelah ditimbang
  const { data: currentOrder } = await supabase
    .from("orders")
    .select("status")
    .eq("id", idParsed.data)
    .single();

  if (!currentOrder) {
    return { success: false, message: "Pesanan tidak ditemukan." };
  }

  if (
    currentOrder.status !== "menunggu_ditimbang" &&
    parsed.data.status === "menunggu_ditimbang"
  ) {
    return {
      success: false,
      message:
        "Pesanan yang sudah ditimbang tidak bisa kembali ke Menunggu ditimbang.",
    };
  }

  const { error } = await supabase
    .from("orders")
    .update({ status: parsed.data.status })
    .eq("id", idParsed.data);

  if (error) {
    return {
      success: false,
      message: "Gagal memperbarui status pesanan.",
    };
  }

  revalidatePath("/dashboard");
  revalidatePath(`/orders/${idParsed.data}`);
  revalidatePath("/summary");
  return {
    success: true,
    message: "Status pesanan berhasil diperbarui.",
    data: { id: idParsed.data, status: parsed.data.status },
  };
}

export async function createCustomerOrder(
  _prevState: ActionState<{ id: string; order_code: string }>,
  formData: FormData
): Promise<ActionState<{ id: string; order_code: string }>> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, message: "Silakan login terlebih dahulu." };
  }

  const parsed = createCustomerOrderSchema.safeParse({
    service_id: formData.get("service_id"),
    customer_phone: formData.get("customer_phone") ?? "",
    notes: formData.get("notes") ?? undefined,
  });

  if (!parsed.success) {
    return {
      success: false,
      message: "Periksa kembali data pesanan.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name")
    .eq("id", user.id)
    .single();

  const orderCode = generateOrderCode();

  // Trigger DB otomatis memaksa status = 'menunggu_ditimbang', weight_or_qty = NULL, total_price = 0
  const { data: order, error } = await supabase
    .from("orders")
    .insert({
      order_code: orderCode,
      customer_id: user.id,
      customer_name: profile?.full_name || user.email?.split("@")[0] || "Pelanggan",
      customer_phone: parsed.data.customer_phone,
      service_id: parsed.data.service_id,
      weight_or_qty: null,
      total_price: 0,
      status: "menunggu_ditimbang",
      notes: parsed.data.notes,
      due_at: null,
    })
    .select("id, order_code")
    .single();

  if (error || !order) {
    return {
      success: false,
      message: "Gagal mengirim pesanan. Silakan coba lagi.",
    };
  }

  revalidatePath("/my-orders");
  revalidatePath("/dashboard");
  return {
    success: true,
    message: `Pesanan ${order.order_code} terkirim. Menunggu ditimbang oleh kasir.`,
    data: order,
  };
}

export async function weighOrder(
  orderId: string,
  weightOrQty: number
): Promise<ActionState> {
  const idParsed = orderIdSchema.safeParse(orderId);
  if (!idParsed.success) {
    return { success: false, message: "ID pesanan tidak valid." };
  }

  if (!Number.isFinite(weightOrQty) || weightOrQty <= 0 || weightOrQty > 500) {
    return { success: false, message: "Berat/jumlah harus antara 0,1 dan 500." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, message: "Tidak terautentikasi." };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (profile?.role !== "admin" && profile?.role !== "kasir") {
    return {
      success: false,
      message: "Akses ditolak. Hanya kasir atau admin yang dapat menimbang pesanan.",
    };
  }

  // Trigger DB otomatis menghitung total_price, mengisi due_at, dan memindahkan status ke 'antri'
  const { error } = await supabase
    .from("orders")
    .update({
      weight_or_qty: weightOrQty,
      status: "antri",
    })
    .eq("id", idParsed.data);

  if (error) {
    return { success: false, message: "Gagal menyimpan berat pesanan." };
  }

  revalidatePath("/dashboard");
  revalidatePath(`/orders/${idParsed.data}`);
  revalidatePath("/my-orders");
  revalidatePath("/summary");
  return {
    success: true,
    message: "Berat disimpan. Pesanan masuk ke Antri.",
  };
}

export async function deleteOrder(orderId: string): Promise<ActionState> {
  const idParsed = orderIdSchema.safeParse(orderId);
  if (!idParsed.success) {
    return {
      success: false,
      message: "ID pesanan tidak valid.",
    };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, message: "Tidak terautentikasi." };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (profile?.role !== "admin") {
    return {
      success: false,
      message: "Akses ditolak. Hanya admin yang dapat membatalkan pesanan.",
    };
  }

  const { error } = await supabase
    .from("orders")
    .delete()
    .eq("id", idParsed.data);

  if (error) {
    return {
      success: false,
      message: "Gagal membatalkan pesanan. Hanya admin yang dapat membatalkan.",
    };
  }

  revalidatePath("/dashboard");
  revalidatePath("/summary");
  return { success: true, message: "Pesanan berhasil dibatalkan." };
}
