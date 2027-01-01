import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { Clock, Waves, Sparkles, PackageCheck } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUserAndProfile } from "@/lib/supabase/current-user";
import {
  ORDER_STATUS_LABEL,
  type Order,
  type OrderStatus,
} from "@/types/database";
import { OrderSearchInput } from "@/components/orders/order-search-input";
import { OrderBoardCard } from "@/components/orders/order-board-card";
import { PendingWeighCard } from "@/components/orders/pending-weigh-card";
import { RealtimeOrdersListener } from "@/components/orders/realtime-orders-listener";

export const metadata: Metadata = {
  title: "Papan Pesanan — viwash",
};

const BOARD_STATUSES: OrderStatus[] = [
  "antri",
  "dicuci",
  "setrika",
  "siap_diambil",
];

function IronIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M9 6h6a4 4 0 0 1 4 4v8H3v-1a7 7 0 0 1 7-7h9" />
      <path d="M3 18h18" />
    </svg>
  );
}

function StageIcon({ status }: { status: OrderStatus }) {
  switch (status) {
    case "antri":
      return <Clock className="h-5 w-5 text-[#BE185D]" />;
    case "dicuci":
      return <Waves className="h-5 w-5 text-[#BE185D]" />;
    case "setrika":
      return <IronIcon className="h-5 w-5 text-[#BE185D]" />;
    case "siap_diambil":
      return <PackageCheck className="h-5 w-5 text-[#BE185D]" />;
    default:
      return null;
  }
}

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string }>;
}) {
  const { search } = await searchParams;
  const trimmedSearch = search?.trim() ?? "";

  const supabase = await createClient();
  const { role } = await getCurrentUserAndProfile();

  // Pelanggan (member) diarahkan ke halaman pesan bergaya chat
  if (role === "member") {
    redirect("/order");
  }

  const canEditStatus = role === "admin" || role === "kasir";

  let orderQuery = supabase
    .from("orders")
    .select(
      "id, order_code, customer_id, customer_name, customer_phone, service_id, weight_or_qty, total_price, status, notes, due_at, created_at, updated_at, service:services(id, name, unit, price), customer:profiles(id, full_name, phone)"
    )
    .neq("status", "selesai")
    .order("created_at", { ascending: false })
    .limit(100);

  if (trimmedSearch) {
    orderQuery = orderQuery.or(
      `order_code.ilike.%${trimmedSearch}%,customer_name.ilike.%${trimmedSearch}%`
    );
  }

  const { data: orders, error } = await orderQuery;
  const orderList = (orders ?? []) as unknown as Order[];

  const grouped: Record<OrderStatus, Order[]> = {
    menunggu_ditimbang: [],
    antri: [],
    dicuci: [],
    setrika: [],
    siap_diambil: [],
    selesai: [],
  };

  for (const order of orderList) {
    if (grouped[order.status]) {
      grouped[order.status].push(order);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <RealtimeOrdersListener />
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-4">
          <h1 className="text-[32px] font-medium leading-normal text-[#500724] sm:text-[40px]">
            Cucian hari ini
          </h1>
          <Link
            href="/orders/new"
            className="inline-flex w-fit items-center justify-center rounded-full bg-[#BE185D] px-6 py-3.5 text-center text-[18px] font-medium text-white transition-colors hover:bg-[#9D174D]"
          >
            + Pesanan baru
          </Link>
        </div>

        <div className="flex items-center gap-2">
          <Suspense fallback={null}>
            <OrderSearchInput />
          </Suspense>
          {trimmedSearch && (
            <Link
              href="/dashboard"
              className="inline-flex h-10 shrink-0 items-center justify-center rounded-full bg-white px-4 text-center text-sm font-medium text-[#500724] hover:bg-[#FBCFE8]"
            >
              Reset
            </Link>
          )}
        </div>
      </div>

      {error && (
        <div className="rounded-[16px] border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700">
          Gagal memuat papan pesanan: {error.message}
        </div>
      )}

      {/* Pesanan dari pelanggan yang menunggu ditimbang */}
      {grouped.menunggu_ditimbang.length > 0 && (
        <section className="flex flex-col gap-3 rounded-[16px] bg-white p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-[20px] font-medium text-[#BE185D]">
              Menunggu ditimbang
            </h2>
            <span className="rounded-full bg-[#FCE7F3] px-2.5 py-0.5 text-sm font-medium text-[#500724]">
              {grouped.menunggu_ditimbang.length}
            </span>
          </div>
          <div className="flex flex-col gap-3">
            {grouped.menunggu_ditimbang.map((order) => (
              <PendingWeighCard key={order.id} order={order} />
            ))}
          </div>
        </section>
      )}

      {/* 4-Column Kanban Board — selesai orders are hidden from board */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {BOARD_STATUSES.map((status) => {
          const items = grouped[status];
          return (
            <section
              key={status}
              className="flex min-h-[260px] flex-col gap-3 rounded-[16px] bg-white p-4 xl:min-h-[520px]"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <StageIcon status={status} />
                  <h2 className="text-[22px] font-medium leading-normal text-[#BE185D]">
                    {ORDER_STATUS_LABEL[status]}
                  </h2>
                </div>
                <span className="rounded-full bg-[#FDF2F8] px-2.5 py-0.5 text-sm font-medium text-[#831843]">
                  {items.length}
                </span>
              </div>

              {items.length > 0 ? (
                <div className="flex flex-col gap-3">
                  {items.map((order) => (
                    <OrderBoardCard
                      key={order.id}
                      order={order}
                      canEditStatus={canEditStatus}
                    />
                  ))}
                </div>
              ) : (
                <div className="flex flex-1 flex-col items-center justify-center gap-2 rounded-[12px] border border-dashed border-[#FBCFE8] p-6 text-center text-sm text-[#831843]">
                  <Sparkles className="h-5 w-5 text-[#BE185D]/50" />
                  <span>
                    {trimmedSearch
                      ? "Tidak ada yang cocok."
                      : "Belum ada pesanan."}
                  </span>
                </div>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}
