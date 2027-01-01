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
