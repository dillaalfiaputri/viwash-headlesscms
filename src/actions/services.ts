"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { ActionState } from "@/lib/action-state";
import { createServiceSchema } from "@/lib/validations/service";

async function requireAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { error: "Tidak terautentikasi.", supabase: null };

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (profile?.role !== "admin") {
    return {
      error: "Akses ditolak. Hanya admin yang dapat mengelola layanan.",
      supabase: null,
    };
  }

  return { error: null, supabase };
}

export async function createService(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const { error: authError, supabase } = await requireAdmin();
  if (authError || !supabase) {
    return { success: false, message: authError ?? "Akses ditolak." };
  }

  const parsed = createServiceSchema.safeParse({
    name: formData.get("name"),
    description: formData.get("description") ?? undefined,
    unit: formData.get("unit"),
    price: formData.get("price"),
    duration_hours: formData.get("duration_hours"),
  });

  if (!parsed.success) {
    return {
      success: false,
      message: "Data layanan belum valid.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const { error } = await supabase.from("services").insert({
    name: parsed.data.name,
    description: parsed.data.description || null,
    unit: parsed.data.unit,
    price: parsed.data.price,
    duration_hours: parsed.data.duration_hours,
  });

  if (error) {
    return {
      success: false,
      message: error.message || "Gagal menambahkan layanan baru.",
    };
  }

  revalidatePath("/services");
  revalidatePath("/orders/new");
  return { success: true, message: "Layanan baru berhasil ditambahkan." };
}

export async function updateServicePrice(
  serviceId: string,
  price: number
): Promise<ActionState> {
  const { error: authError, supabase } = await requireAdmin();
  if (authError || !supabase) {
    return { success: false, message: authError ?? "Akses ditolak." };
  }

  if (!Number.isFinite(price) || price <= 0) {
    return { success: false, message: "Harga harus lebih dari 0." };
  }

  const { error } = await supabase
    .from("services")
    .update({ price: Math.round(price) })
    .eq("id", serviceId);

  if (error) {
    return { success: false, message: "Gagal memperbarui harga layanan." };
  }

  revalidatePath("/services");
  revalidatePath("/orders/new");
  return { success: true, message: "Harga layanan diperbarui." };
}

export async function toggleServiceActive(
  serviceId: string,
  isActive: boolean
): Promise<ActionState> {
  const { error: authError, supabase } = await requireAdmin();
  if (authError || !supabase) {
    return { success: false, message: authError ?? "Akses ditolak." };
  }

  const { error } = await supabase
    .from("services")
    .update({ is_active: isActive })
    .eq("id", serviceId);

  if (error) {
    return { success: false, message: "Gagal memperbarui status layanan." };
  }

  revalidatePath("/services");
  revalidatePath("/orders/new");
  return {
    success: true,
    message: isActive ? "Layanan diaktifkan." : "Layanan dinonaktifkan.",
  };
}
