import Link from "next/link";
import { Suspense } from "react";
import {
  ArrowRight,
  Package,
  Clock,
  CheckCircle2,
  PackageCheck,
  Inbox,
  RotateCcw,
  CalendarClock,
  User,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { formatRupiah, formatDateTime } from "@/lib/utils";
import type { Order, Service, Tag, UserRole } from "@/types/database";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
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
import { orderFilterQuerySchema } from "@/lib/validations/order";

const PAGE_SIZE = 8;

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string; status?: string; page?: string }>;
}) {
  const params = await searchParams;
  const { search, status, page } = orderFilterQuerySchema.parse(params);
  const from = (page - 1) * PAGE_SIZE;
  const to = from + PAGE_SIZE - 1;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: profile } = user
    ? await supabase
        .from("profiles")
        .select("full_name, role")
        .eq("id", user.id)
        .single()
    : { data: null };

  const role: UserRole = (profile?.role as UserRole) ?? "member";
  const isAdmin = role === "admin";

  let orderQuery = supabase
    .from("orders")
    .select(
      "id, order_code, customer_id, service_id, weight_or_qty, total_price, status, notes, due_at, created_at, updated_at, service:services(id, name, unit, price), customer:profiles(id, full_name, phone)",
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
    { count: readyCount },
    { count: doneCount },
  ] = await Promise.all([
    orderQuery,
    supabase.from("services").select("*").eq("is_active", true).order("price"),
    supabase.from("tags").select("*").order("name"),
    supabase
      .from("orders")
      .select("*", { count: "exact", head: true })
      .in("status", ["antri", "dicuci", "setrika"]),
    supabase
      .from("orders")
      .select("*", { count: "exact", head: true })
      .eq("status", "siap_diambil"),
    supabase
      .from("orders")
      .select("*", { count: "exact", head: true })
      .eq("status", "selesai"),
  ]);

  const totalItems = count ?? 0;
  const totalPages = Math.max(1, Math.ceil(totalItems / PAGE_SIZE));
  const hasFilter = Boolean(search) || (status && status !== "all");
  const orderList = (orders ?? []) as unknown as Order[];

  function pageHref(nextPage: number) {
    const sp = new URLSearchParams();
    if (search) sp.set("search", search);
    if (status && status !== "all") sp.set("status", status);
    sp.set("page", String(nextPage));
    return `/dashboard?${sp.toString()}`;
  }

  return (
    <div className="space-y-6">
      {/* Header Sambutan Kontekstual */}
      <MotionFadeIn className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              {isAdmin
                ? "Operasional Laundry"
                : `Halo, ${profile?.full_name?.split(" ")[0] ?? "Pelanggan"}`}
            </h1>
            <Badge variant={isAdmin ? "default" : "secondary"}>
              {isAdmin ? "Mode Admin" : "Pelanggan"}
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground">
            {isAdmin
              ? "Kelola seluruh antrian cucian pelanggan, perbarui tahapan proses, dan buat transaksi baru."
              : "Buat pesanan cucian baru dan pantau progres pengerjaan laundry Anda secara real-time."}
          </p>
        </div>
      </MotionFadeIn>

      {/* KPI Cards (4 Metrik Utama) */}
      <MotionStagger className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        <MotionStaggerItem>
          <Card className="border-border/80">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xs font-medium text-muted-foreground">
                {hasFilter ? "Hasil Filter" : "Total Pesanan"}
              </CardTitle>
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Package className="h-4 w-4" />
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold tracking-tight">{totalItems}</p>
              <p className="mt-0.5 text-[11px] text-muted-foreground">
                {isAdmin ? "Semua transaksi tercatat" : "Riwayat pesanan Anda"}
              </p>
            </CardContent>
          </Card>
        </MotionStaggerItem>

        <MotionStaggerItem>
          <Card className="border-border/80">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xs font-medium text-muted-foreground">
                Sedang Dikerjakan
              </CardTitle>
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500/10 text-amber-600">
                <Clock className="h-4 w-4" />
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold tracking-tight">
                {activeCount ?? 0}
              </p>
              <p className="mt-0.5 text-[11px] text-muted-foreground">
                Antri, dicuci, atau setrika
              </p>
            </CardContent>
          </Card>
        </MotionStaggerItem>

        <MotionStaggerItem>
          <Card className="border-border/80">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xs font-medium text-muted-foreground">
                Siap Diambil
              </CardTitle>
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-500/10 text-sky-600">
                <PackageCheck className="h-4 w-4" />
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold tracking-tight">
                {readyCount ?? 0}
              </p>
              <p className="mt-0.5 text-[11px] text-muted-foreground">
                Menunggu pengambilan
              </p>
            </CardContent>
          </Card>
        </MotionStaggerItem>

        <MotionStaggerItem>
          <Card className="border-border/80">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xs font-medium text-muted-foreground">
                Selesai
              </CardTitle>
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600">
                <CheckCircle2 className="h-4 w-4" />
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold tracking-tight">
                {doneCount ?? 0}
              </p>
              <p className="mt-0.5 text-[11px] text-muted-foreground">
                Telah diserahkan
              </p>
            </CardContent>
          </Card>
        </MotionStaggerItem>
      </MotionStagger>

      {/* Form Pesanan Baru */}
      <NewOrderForm
        services={(services ?? []) as Service[]}
        tags={(tags ?? []) as Tag[]}
      />

      {/* Daftar Pesanan + Filter Bar */}
      <div className="space-y-3">
        <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
          <Suspense fallback={null}>
            <OrderStatusTabs />
          </Suspense>
          <div className="flex items-center gap-2">
            <Suspense fallback={null}>
              <OrderSearchInput />
            </Suspense>
            {hasFilter && (
              <Link
                href="/dashboard"
                className={buttonVariants({
                  variant: "outline",
                  size: "sm",
                  className: "h-10 shrink-0",
                })}
                title="Reset filter"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </Link>
            )}
          </div>
        </div>

        <Card className="overflow-hidden border-border/80">
          {orderList.length > 0 ? (
            <>
              {/* Tampilan Kartu Responsif untuk Mobile */}
              <div className="divide-y divide-border md:hidden">
                {orderList.map((order) => (
                  <Link
                    key={order.id}
                    href={`/orders/${order.id}`}
                    className="block p-4 transition-colors hover:bg-muted/30 active:bg-muted/50"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="font-mono text-xs font-bold text-primary">
                          {order.order_code}
                        </span>
                        <p className="mt-0.5 text-sm font-semibold text-foreground">
                          {order.service?.name ?? "Layanan Laundry"}
                        </p>
                        {isAdmin && order.customer?.full_name && (
                          <p className="mt-0.5 inline-flex items-center gap-1 text-xs text-muted-foreground">
                            <User className="h-3 w-3" />
                            {order.customer.full_name}
                          </p>
                        )}
                      </div>
                      <StatusBadge status={order.status} />
                    </div>

                    <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
                      <span>
                        {order.weight_or_qty} {order.service?.unit ?? ""} &bull;{" "}
                        <strong className="text-foreground">
                          {formatRupiah(order.total_price)}
                        </strong>
                      </span>
                      <span className="inline-flex items-center gap-1 font-medium text-primary">
                        {isAdmin ? "Kelola" : "Lacak"}
                        <ArrowRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </Link>
                ))}
              </div>

              {/* Tampilan Tabel untuk Desktop */}
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-border bg-muted/45 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    <tr>
                      <th className="px-4 py-3.5">Kode Pesanan</th>
                      {isAdmin && <th className="px-4 py-3.5">Pelanggan</th>}
                      <th className="px-4 py-3.5">Layanan</th>
                      <th className="px-4 py-3.5">Berat / Qty</th>
                      <th className="px-4 py-3.5">Total Biaya</th>
                      <th className="px-4 py-3.5">Status</th>
                      <th className="px-4 py-3.5">Estimasi Selesai</th>
                      <th className="px-4 py-3.5 text-right">
                        {isAdmin ? "Kelola" : "Detail"}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/80">
                    {orderList.map((order) => (
                      <tr
                        key={order.id}
                        className="group transition-colors hover:bg-muted/30"
                      >
                        <td className="px-4 py-3.5">
                          <Link
                            href={`/orders/${order.id}`}
                            className="font-mono text-xs font-bold text-foreground group-hover:text-primary"
                          >
                            {order.order_code}
                          </Link>
                        </td>
                        {isAdmin && (
                          <td className="px-4 py-3.5 text-xs font-medium text-foreground">
                            {order.customer?.full_name ?? "-"}
                          </td>
                        )}
                        <td className="px-4 py-3.5 font-medium">
                          {order.service?.name ?? "-"}
                        </td>
                        <td className="px-4 py-3.5 text-muted-foreground">
                          {order.weight_or_qty} {order.service?.unit ?? ""}
                        </td>
                        <td className="px-4 py-3.5 font-semibold">
                          {formatRupiah(order.total_price)}
                        </td>
                        <td className="px-4 py-3.5">
                          <StatusBadge status={order.status} />
                        </td>
                        <td className="px-4 py-3.5 text-xs text-muted-foreground">
                          <span className="inline-flex items-center gap-1.5">
                            <CalendarClock className="h-3.5 w-3.5 text-muted-foreground/80" />
                            {formatDateTime(order.due_at)}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 text-right">
                          <Link
                            href={`/orders/${order.id}`}
                            className={buttonVariants({
                              variant: "ghost",
                              size: "sm",
                              className: "text-xs font-medium",
                            })}
                          >
                            {isAdmin ? "Kelola" : "Lacak"}
                            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center justify-center gap-3 px-4 py-14 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
                <Inbox className="h-6 w-6" />
              </div>
              <div className="space-y-1">
                <p className="text-sm font-semibold text-foreground">
                  {hasFilter
                    ? "Tidak ada pesanan yang cocok"
                    : "Belum ada pesanan laundry"}
                </p>
                <p className="max-w-sm text-xs text-muted-foreground">
                  {hasFilter
                    ? "Coba ubah filter status atau kata kunci pencarian kode pesanan Anda."
                    : "Gunakan formulir Buat Pesanan Laundry di atas untuk mencatat transaksi pertama Anda."}
                </p>
              </div>
              {hasFilter && (
                <Link
                  href="/dashboard"
                  className={buttonVariants({ variant: "outline", size: "sm" })}
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Tampilkan Semua Pesanan
                </Link>
              )}
            </div>
          )}

          {/* Pagination */}
          <div className="flex flex-col items-center justify-between gap-2 border-t border-border bg-muted/20 px-4 py-3 text-xs text-muted-foreground sm:flex-row">
            <span>
              Menampilkan{" "}
              <strong className="font-semibold text-foreground">
                {orderList.length}
              </strong>{" "}
              dari{" "}
              <strong className="font-semibold text-foreground">
                {totalItems}
              </strong>{" "}
              pesanan &bull; Halaman {page} / {totalPages}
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
    </div>
  );
}
