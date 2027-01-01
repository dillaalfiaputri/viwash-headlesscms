import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import type { Service, Tag } from "@/types/database";
import { ChatOrderBuilder } from "@/components/orders/chat-order-builder";

export const metadata: Metadata = {
  title: "Pesanan Baru — viwash",
};

export default async function NewOrderPage() {
  const supabase = await createClient();

  const [{ data: services }, { data: tags }] = await Promise.all([
    supabase.from("services").select("*").eq("is_active", true).order("price"),
    supabase.from("tags").select("*").order("name"),
  ]);

  return (
    <div className="mx-auto flex w-full max-w-[1100px] flex-col gap-6">
      <div className="space-y-1">
        <h1 className="text-[30px] font-medium leading-normal text-[#10231f] sm:text-[36px]">
          Pesanan baru
        </h1>
        <p className="text-base text-[#4a625c]">
          Lengkapi data pelanggan, pilih layanan, dan masukkan jumlah cucian.
        </p>
      </div>

      <ChatOrderBuilder
        services={(services ?? []) as Service[]}
        tags={(tags ?? []) as Tag[]}
      />
    </div>
  );
}
