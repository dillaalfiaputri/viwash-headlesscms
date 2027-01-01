import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUserAndProfile } from "@/lib/supabase/current-user";
import type { Service } from "@/types/database";
import { CustomerChatOrder } from "@/components/orders/customer-chat-order";
import { SoapBubbles } from "@/components/ui/soap-bubbles";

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

  // Lock exactly to viewport so there is zero extra scroll or light gap below
  return (
    <div className="fixed inset-x-0 bottom-0 top-[52px] z-10 flex flex-col overflow-hidden bg-[#BE185D] md:left-[240px] md:top-0 md:border-l md:border-white/20 md:bg-[#9D174D]">
      <SoapBubbles tone="dark" />
      <div className="relative z-10 flex h-full w-full flex-col">
        <CustomerChatOrder
          services={(services ?? []) as Service[]}
          customerName={customerName}
          defaultPhone={lastOrder?.customer_phone ?? ""}
        />
      </div>
    </div>
  );
}
