import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { Service } from "@/types/database";
import { ServicesManager } from "@/components/admin/services-manager";

export const metadata: Metadata = {
  title: "Layanan & Harga — viwash",
};

export default async function ServicesPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: profile } = user
    ? await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .single()
    : { data: null };

  if (profile?.role !== "admin") {
    redirect("/dashboard");
  }

  const { data: services } = await supabase
    .from("services")
    .select("*")
    .order("is_active", { ascending: false })
    .order("price");

  return (
    <div className="flex flex-col gap-6">
      <div className="space-y-1">
        <h1 className="text-[32px] font-medium leading-normal text-[#500724] sm:text-[40px]">
          Layanan &amp; harga
        </h1>
        <p className="text-[17px] text-[#831843]">
          Kelola daftar layanan kiloan dan satuan serta perbarui harga.
        </p>
      </div>

      <ServicesManager services={(services ?? []) as Service[]} />
    </div>
  );
}
