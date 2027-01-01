import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUserAndProfile } from "@/lib/supabase/current-user";
import { formatDateTime, formatRupiah } from "@/lib/utils";
import { ORDER_STATUS_LABEL, type Order } from "@/types/database";
import { MyOrdersAutoRefresh } from "@/components/orders/my-orders-auto-refresh";
import { RealtimeOrdersListener } from "@/components/orders/realtime-orders-listener";

export const metadata: Metadata = {
  title: "Pesanan Saya — viwash",
};

export default async function MyOrdersPage() {
  const supabase = await createClient();
  const { user } = await getCurrentUserAndProfile();

  const { data: orders } = user
    ? await supabase
        .from("orders")
        .select(
          "id, order_code, status, weight_or_qty, total_price, due_at, created_at, notes, service:services(id, name, unit, price)"
        )
        .eq("customer_id", user.id)
        .order("created_at", { ascending: false })
    : { data: [] };

  const orderList = (orders ?? []) as unknown as Order[];

  return (
    <div className="mx-auto flex w-full max-w-[900px] flex-col gap-5 sm:gap-6">
      <MyOrdersAutoRefresh intervalMs={15000} />
      {user && <RealtimeOrdersListener customerId={user.id} />}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-[32px] font-medium leading-normal text-[#500724] sm:text-[40px]">
            Pesanan saya
          </h1>
          <p className="text-base text-[#831843]">
            Pantau status dan riwayat cucian Anda.
          </p>
        </div>

        <Link
          href="/order"
          className="inline-flex w-fit items-center justify-center rounded-full bg-[#BE185D] px-6 py-3 text-center text-sm font-medium text-white hover:bg-[#9D174D]"
        >
          + Pesan cucian
        </Link>
      </div>

      {orderList.length > 0 ? (
        <div className="flex flex-col gap-3">
          {orderList.map((order) => (
            <Link
              key={order.id}
              href={`/orders/${order.id}`}
              className="flex flex-col gap-3 rounded-[16px] bg-white p-5 transition-colors hover:bg-[#FBCFE8]/60 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-sm font-medium text-[#BE185D]">
                    {order.order_code}
                  </span>
                  <span className="rounded-full bg-[#FCE7F3] px-3 py-0.5 text-xs font-medium text-[#500724]">
                    {ORDER_STATUS_LABEL[order.status]}
                  </span>
                </div>
                <p className="text-[18px] font-medium text-[#500724]">
                  {order.service?.name ?? "Layanan"}
                  {order.weight_or_qty != null
                    ? ` · ${order.weight_or_qty} ${order.service?.unit ?? ""}`
                    : " · Belum ditimbang"}
                </p>
                <p className="text-xs text-[#831843]">
                  Dibuat: {formatDateTime(order.created_at)}
                </p>
              </div>

              <div className="sm:text-right">
                {order.status === "menunggu_ditimbang" ? (
                  <p className="text-sm font-medium text-[#831843]">
                    Total menyusul
                  </p>
                ) : (
                  <p className="text-[22px] font-medium text-[#BE185D]">
                    {formatRupiah(order.total_price)}
                  </p>
                )}
                {order.due_at && (
                  <p className="text-xs text-[#831843]">
                    Selesai: {formatDateTime(order.due_at)}
                  </p>
                )}
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="rounded-[16px] bg-white p-10 text-center">
          <p className="text-base text-[#831843]">
            Belum ada pesanan cucian.
          </p>
          <Link
            href="/order"
            className="mt-4 inline-flex items-center justify-center rounded-full bg-[#BE185D] px-6 py-3 text-sm font-medium text-white hover:bg-[#9D174D]"
          >
            Pesan cucian sekarang
          </Link>
        </div>
      )}
    </div>
  );
}
