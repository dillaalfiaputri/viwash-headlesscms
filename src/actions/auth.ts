"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { ActionState } from "@/lib/action-state";
import { emailPasswordSchema, magicLinkSchema } from "@/lib/validations/auth";

export async function signInWithEmail(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const parsed = emailPasswordSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return {
      success: false,
      message: "Periksa kembali email dan kata sandi Anda.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);

  if (error) {
    return {
      success: false,
      message: "Email atau kata sandi salah.",
    };
  }

  revalidatePath("/", "layout");
  redirect("/dashboard");
}

export async function signUpWithEmail(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const parsed = emailPasswordSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return {
      success: false,
      message: "Periksa kembali data pendaftaran Anda.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const rawFullName = String(formData.get("full_name") ?? "").trim();
  const supabase = await createClient();
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

  const { error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      emailRedirectTo: `${appUrl}/auth/callback`,
      ...(rawFullName ? { data: { full_name: rawFullName } } : {}),
    },
  });

  if (error) {
    return {
      success: false,
      message: error.message || "Gagal mendaftar. Coba lagi.",
    };
  }

  return {
    success: true,
    message: "Pendaftaran berhasil! Silakan cek email untuk verifikasi.",
  };
}

export async function sendMagicLink(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const parsed = magicLinkSchema.safeParse({
    email: formData.get("email"),
  });

  if (!parsed.success) {
    return {
      success: false,
      message: "Format email tidak valid.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const supabase = await createClient();
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

  const { error } = await supabase.auth.signInWithOtp({
    email: parsed.data.email,
    options: {
      emailRedirectTo: `${appUrl}/auth/callback`,
    },
  });

  if (error) {
    return {
      success: false,
      message: "Gagal mengirim Magic Link. Coba beberapa saat lagi.",
    };
  }

  return {
    success: true,
    message: "Magic Link telah dikirim ke email Anda. Periksa kotak masuk.",
  };
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/login");
}

export async function changePassword(
  currentPassword: string,
  newPassword: string
): Promise<ActionState> {
  if (!currentPassword || currentPassword.length < 6) {
    return { success: false, message: "Masukkan kata sandi lama Anda." };
  }
  if (!newPassword || newPassword.length < 6) {
    return {
      success: false,
      message: "Kata sandi baru minimal 6 karakter.",
    };
  }
  if (currentPassword === newPassword) {
    return {
      success: false,
      message: "Kata sandi baru harus berbeda dari kata sandi lama.",
    };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || !user.email) {
    return { success: false, message: "Tidak terautentikasi." };
  }

  // Verifikasi kata sandi lama terlebih dahulu
  const { error: verifyError } = await supabase.auth.signInWithPassword({
    email: user.email,
    password: currentPassword,
  });

  if (verifyError) {
    return { success: false, message: "Kata sandi lama salah." };
  }

  // Langsung perbarui kata sandi
  const { error: updateError } = await supabase.auth.updateUser({
    password: newPassword,
  });

  if (updateError) {
    return {
      success: false,
      message: updateError.message || "Gagal mengganti kata sandi.",
    };
  }

  return { success: true, message: "Kata sandi berhasil diganti." };
}
