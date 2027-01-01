import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUserAndProfile } from "@/lib/supabase/current-user";
import type { Service } from "@/types/database";
import { CustomerChatOrder } from "@/components/orders/customer-chat-order";

export const metadata: Metadata = {
  title: "Pesan Cucian — viwash",
};

export default async function CustomerOrderPage() {
  const supabase = await createClient();
  const { user, profile } = await getCurrentUserAndProfile();

  const [{ data: services }, { data: lastOrder }] = await Promise.all([
    supabase.from("services").select("*").eq("is_active", true).order("price"),
    user
      ? supabase
          .from("orders")
          .select("customer_phone")
          .eq("customer_id", user.id)
          .not("customer_phone", "is", null)
          .order("created_at", { ascending: false })
          .limit(1)
          .maybeSingle()
      : Promise.resolve({ data: null }),
  ]);

  const customerName =
    profile?.full_name || user?.email?.split("@")[0] || "Pelanggan";

  return (
    <div className="mx-auto flex w-full max-w-[820px] flex-col gap-5 sm:gap-6">
      <div className="space-y-1 text-center">
        <h1 className="text-[28px] font-medium leading-normal text-[#10231f] sm:text-[40px]">
          Pesan cucian
        </h1>
        <p className="text-sm text-[#4a625c] sm:text-base">
          Pilih layanan lewat tombol balasan. Total biaya dihitung setelah
          ditimbang oleh kasir.
        </p>
      </div>

      <CustomerChatOrder
        services={(services ?? []) as Service[]}
        customerName={customerName}
        defaultPhone={lastOrder?.customer_phone ?? ""}
      />
    </div>
  );
}
