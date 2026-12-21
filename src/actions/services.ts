"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { ActionState } from "@/lib/action-state";
import { createServiceSchema } from "@/lib/validations/service";

export async function createService(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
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
      message: "Akses ditolak. Hanya admin yang dapat menambah layanan.",
    };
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
      message: "Gagal menambahkan layanan baru.",
    };
  }

  revalidatePath("/dashboard");
  return { success: true, message: "Layanan baru berhasil ditambahkan." };
}
