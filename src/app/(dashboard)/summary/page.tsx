import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { formatRupiah } from "@/lib/utils";
import { ORDER_STATUS_LABEL, type OrderStatus } from "@/types/database";

export const metadata: Metadata = {
  title: "Ringkasan — viwash",
};

export default async function SummaryPage() {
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

  const { data: orders } = await supabase
    .from("orders")
    .select("status, total_price");

  const list = orders ?? [];
  const totalOrders = list.length;
  const totalRevenue = list.reduce((sum, o) => sum + (o.total_price || 0), 0);

  const countByStatus: Record<OrderStatus, number> = {
    menunggu_ditimbang: 0,
    antri: 0,
    dicuci: 0,
    setrika: 0,
    siap_diambil: 0,
    selesai: 0,
  };

  for (const o of list) {
    const s = o.status as OrderStatus;
    if (s in countByStatus) {
      countByStatus[s] += 1;
    }
  }

  const activeCount =
    countByStatus.antri + countByStatus.dicuci + countByStatus.setrika;

  return (
    <div className="flex flex-col gap-6">
      <div className="space-y-1">
        <h1 className="text-[32px] font-medium leading-normal text-[#10231f] sm:text-[40px]">
          Ringkasan
        </h1>
        <p className="text-[17px] text-[#4a625c]">
          Total jumlah pesanan dan pendapatan dari seluruh data pesanan.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-[16px] bg-white p-6">
          <p className="text-sm text-[#4a625c]">Total pesanan</p>
          <p className="mt-2 text-[36px] font-medium text-[#10231f]">
            {totalOrders}
          </p>
        </div>
        <div className="rounded-[16px] bg-[#c8f7c5] p-6">
          <p className="text-sm text-[#10231f]/80">Total pendapatan</p>
          <p className="mt-2 text-[32px] font-medium text-[#0f5f52]">
            {formatRupiah(totalRevenue)}
          </p>
        </div>
        <div className="rounded-[16px] bg-white p-6">
          <p className="text-sm text-[#4a625c]">Sedang diproses</p>
          <p className="mt-2 text-[36px] font-medium text-[#10231f]">
            {activeCount}
          </p>
        </div>
        <div className="rounded-[16px] bg-white p-6">
          <p className="text-sm text-[#4a625c]">Selesai</p>
          <p className="mt-2 text-[36px] font-medium text-[#0f5f52]">
            {countByStatus.selesai}
          </p>
        </div>
      </div>

      <section className="rounded-[16px] bg-white p-6">
        <h2 className="mb-4 text-[22px] font-medium text-[#10231f]">
          Rincian per status
        </h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          {(Object.keys(countByStatus) as OrderStatus[]).map((status) => (
            <div
              key={status}
              className="rounded-[12px] bg-[#f1f7f4] p-4 text-center"
            >
              <p className="text-sm text-[#4a625c]">
                {ORDER_STATUS_LABEL[status]}
              </p>
              <p className="mt-1 text-[28px] font-medium text-[#0f5f52]">
                {countByStatus[status]}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
