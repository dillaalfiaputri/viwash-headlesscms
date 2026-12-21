"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { ActionState } from "@/lib/action-state";
import {
  createOrderSchema,
  orderIdSchema,
  updateOrderStatusSchema,
} from "@/lib/validations/order";
import { generateOrderCode } from "@/lib/utils";
import type { OrderStatus } from "@/types/database";

export async function createOrder(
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

  const rawTags = formData.getAll("tag_ids").map(String).filter(Boolean);

  const parsed = createOrderSchema.safeParse({
    service_id: formData.get("service_id"),
    weight_or_qty: formData.get("weight_or_qty"),
    notes: formData.get("notes") ?? undefined,
    tag_ids: rawTags,
  });

  if (!parsed.success) {
    return {
      success: false,
      message: "Data pesanan belum valid.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  // Ambil harga & durasi layanan dari DB (jangan percaya harga dari client)
  const { data: service, error: serviceErr } = await supabase
    .from("services")
    .select("id, price, duration_hours")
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
      service_id: service.id,
      weight_or_qty: parsed.data.weight_or_qty,
      total_price: totalPrice,
      status: "antri",
      notes: parsed.data.notes,
      due_at: dueAt,
    })
    .select("id, order_code")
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
  return {
    success: true,
    message: `Pesanan ${order.order_code} berhasil dibuat.`,
    data: order,
  };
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

  if (profile?.role !== "admin") {
    return {
      success: false,
      message: "Akses ditolak. Hanya admin yang dapat memperbarui status pesanan.",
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
  return {
    success: true,
    message: "Status pesanan berhasil diperbarui.",
    data: { id: idParsed.data, status: parsed.data.status },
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
      message: "Akses ditolak. Hanya admin yang dapat menghapus pesanan.",
    };
  }

  const { error } = await supabase
    .from("orders")
    .delete()
    .eq("id", idParsed.data);

  if (error) {
    return {
      success: false,
      message: "Gagal menghapus pesanan. Hanya admin yang dapat menghapus.",
    };
  }

  revalidatePath("/dashboard");
  return { success: true, message: "Pesanan berhasil dihapus." };
}
