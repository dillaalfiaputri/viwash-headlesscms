"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { ActionState } from "@/lib/action-state";
import type { UserRole } from "@/types/database";

export async function updateUserRole(
  targetUserId: string,
  nextRole: UserRole
): Promise<ActionState> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, message: "Tidak terautentikasi." };
  }

  const { data: me } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (me?.role !== "admin") {
    return {
      success: false,
      message: "Akses ditolak. Hanya admin yang dapat mengelola peran.",
    };
  }

  if (!["admin", "kasir", "member"].includes(nextRole)) {
    return { success: false, message: "Peran tidak valid." };
  }

  const { error } = await supabase
    .from("profiles")
    .update({ role: nextRole })
    .eq("id", targetUserId);

  if (error) {
    return {
      success: false,
      message: error.message || "Gagal memperbarui peran pengguna.",
    };
  }

  revalidatePath("/cashiers");
  return {
    success: true,
    message: `Peran berhasil diubah menjadi ${nextRole}.`,
  };
}

export async function updateOwnProfile(
  fullName: string,
  phone: string
): Promise<ActionState> {
  const trimmedName = fullName.trim();
  const trimmedPhone = phone.trim();

  if (trimmedName.length < 2 || trimmedName.length > 100) {
    return {
      success: false,
      message: "Nama harus antara 2 sampai 100 karakter.",
    };
  }

  if (trimmedPhone.length > 30) {
    return {
      success: false,
      message: "Nomor HP maksimal 30 karakter.",
    };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, message: "Tidak terautentikasi." };
  }

  const { error } = await supabase
    .from("profiles")
    .update({
      full_name: trimmedName,
      phone: trimmedPhone || null,
    })
    .eq("id", user.id);

  if (error) {
    return { success: false, message: "Gagal memperbarui profil." };
  }

  revalidatePath("/", "layout");
  return { success: true, message: "Profil berhasil diperbarui." };
}
