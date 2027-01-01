import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { Profile } from "@/types/database";
import { CashiersManager } from "@/components/admin/cashiers-manager";

export const metadata: Metadata = {
  title: "Kelola Kasir — viwash",
};

export default async function CashiersPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: me } = user
    ? await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .single()
    : { data: null };

  if (!user || me?.role !== "admin") {
    redirect("/dashboard");
  }

  const { data: profiles } = await supabase
    .from("profiles")
    .select("*")
    .order("created_at", { ascending: false });

  return (
    <div className="flex flex-col gap-6">
      <div className="space-y-1">
        <h1 className="text-[32px] font-medium leading-normal text-[#500724] sm:text-[40px]">
          Kelola kasir
        </h1>
        <p className="text-[17px] text-[#831843]">
          Atur peran pengguna. Akun baru otomatis berstatus member. Admin
          terakhir tidak dapat diturunkan.
        </p>
      </div>

      <CashiersManager
        profiles={(profiles ?? []) as Profile[]}
        currentUserId={user.id}
      />
    </div>
  );
}
