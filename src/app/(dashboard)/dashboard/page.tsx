import Link from "next/link";
import { Suspense } from "react";
import { ArrowRight, Package, Clock, CheckCircle2 } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { formatRupiah, formatDateTime } from "@/lib/utils";
import type { Order, Service, Tag } from "@/types/database";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { StatusBadge } from "@/components/orders/status-badge";
import { OrderSearchInput } from "@/components/orders/order-search-input";
import { OrderStatusTabs } from "@/components/orders/order-status-tabs";
import { NewOrderForm } from "@/components/orders/new-order-form";
import {
  MotionFadeIn,
  MotionStagger,
  MotionStaggerItem,
} from "@/components/motion/motion-primitives";

const PAGE_SIZE = 8;

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string; status?: string; page?: string }>;
}) {
  const params = await searchParams;
  const search = params.search?.trim() ?? "";
  const status = params.status?.trim() ?? "all";
  const page = Math.max(1, Number(params.page ?? "1") || 1);
  const from = (page - 1) * PAGE_SIZE;
  const to = from + PAGE_SIZE - 1;

  const supabase = await createClient();

  let orderQuery = supabase
    .from("orders")
    .select(
      "id, order_code, customer_id, service_id, weight_or_qty, total_price, status, notes, due_at, created_at, updated_at, service:services(id, name, unit, price)",
      { count: "exact" }
    )
    .order("created_at", { ascending: false })
    .range(from, to);

  if (status && status !== "all") {
    orderQuery = orderQuery.eq("status", status);
  }
  if (search) {
    orderQuery = orderQuery.ilike("order_code", `%${search}%`);
  }

  const [
    { data: orders, count },
    { data: services },
    { data: tags },
    { count: activeCount },
    { count: doneCount },
  ] = await Promise.all([
    orderQuery,
    supabase.from("services").select("*").eq("is_active", true).order("price"),
    supabase.from("tags").select("*").order("name"),
    supabase
      .from("orders")
      .select("*", { count: "exact", head: true })
      .in("status", ["antri", "dicuci", "setrika", "siap_diambil"]),
    supabase
      .from("orders")
      .select("*", { count: "exact", head: true })
      .eq("status", "selesai"),
  ]);

  const totalPages = Math.max(1, Math.ceil((count ?? 0) / PAGE_SIZE));

  function pageHref(nextPage: number) {
    const sp = new URLSearchParams();
    if (search) sp.set("search", search);
    if (status && status !== "all") sp.set("status", status);
    sp.set("page", String(nextPage));
    return `/dashboard?${sp.toString()}`;
  }

  return (
    <div className="space-y-6">
      <MotionFadeIn className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold tracking-tight">Dashboard Laundry</h1>
        <p className="text-sm text-muted-foreground">
          Pantau pesanan aktif, buat transaksi baru, dan kelola status cucian.
        </p>
      </MotionFadeIn>

      {/* KPI Cards */}
      <MotionStagger className="grid gap-4 sm:grid-cols-3">
        <MotionStaggerItem>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Total Pesanan (Filter)
              </CardTitle>
              <Package className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">{count ?? 0}</p>
            </CardContent>
          </Card>
        </MotionStaggerItem>

        <MotionStaggerItem>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Sedang Diproses
              </CardTitle>
              <Clock className="h-4 w-4 text-amber-600" />
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">{activeCount ?? 0}</p>
            </CardContent>
          </Card>
        </MotionStaggerItem>

        <MotionStaggerItem>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Selesai
              </CardTitle>
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">{doneCount ?? 0}</p>
            </CardContent>
          </Card>
        </MotionStaggerItem>
      </MotionStagger>

      {/* Form Pesanan Baru */}
      <NewOrderForm
        services={(services ?? []) as Service[]}
        tags={(tags ?? []) as Tag[]}
      />

      {/* URL as State Filter & Search */}
      <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
        <Suspense fallback={null}>
          <OrderStatusTabs />
        </Suspense>
        <Suspense fallback={null}>
          <OrderSearchInput />
        </Suspense>
      </div>

      {/* Tabel Pesanan */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border bg-muted/50 text-xs font-medium uppercase text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Kode</th>
                <th className="px-4 py-3">Layanan</th>
                <th className="px-4 py-3">Qty</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Estimasi Selesai</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {orders && orders.length > 0 ? (
                (orders as unknown as Order[]).map((order) => (
                  <tr
                    key={order.id}
                    className="transition-colors hover:bg-muted/30"
                  >
                    <td className="px-4 py-3 font-mono text-xs font-semibold">
                      {order.order_code}
                    </td>
                    <td className="px-4 py-3">{order.service?.name ?? "-"}</td>
                    <td className="px-4 py-3">
                      {order.weight_or_qty} {order.service?.unit ?? ""}
                    </td>
                    <td className="px-4 py-3 font-medium">
                      {formatRupiah(order.total_price)}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={order.status} />
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">
                      {formatDateTime(order.due_at)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        href={`/orders/${order.id}`}
                        className={buttonVariants({
                          variant: "ghost",
                          size: "sm",
                        })}
                      >
                        Detail
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={7}
                    className="px-4 py-10 text-center text-sm text-muted-foreground"
                  >
                    Belum ada pesanan yang cocok dengan filter ini.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between border-t border-border px-4 py-3 text-xs text-muted-foreground">
          <span>
            Halaman {page} dari {totalPages}
          </span>
          <div className="flex gap-2">
            <Link
              href={pageHref(Math.max(1, page - 1))}
              aria-disabled={page <= 1}
              className={buttonVariants({
                variant: "outline",
                size: "sm",
                className: page <= 1 ? "pointer-events-none opacity-50" : "",
              })}
            >
              Sebelumnya
            </Link>
            <Link
              href={pageHref(Math.min(totalPages, page + 1))}
              aria-disabled={page >= totalPages}
              className={buttonVariants({
                variant: "outline",
                size: "sm",
                className:
                  page >= totalPages ? "pointer-events-none opacity-50" : "",
              })}
            >
              Berikutnya
            </Link>
          </div>
        </div>
      </Card>
    </div>
  );
}
