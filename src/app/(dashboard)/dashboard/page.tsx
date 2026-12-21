import Link from "next/link";
import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { formatRupiah, formatDateTime } from "@/lib/utils";
import type { Order, Service, Tag, UserRole } from "@/types/database";
import { buttonVariants } from "@/components/ui/button";
import { StatusBadge } from "@/components/orders/status-badge";
import { OrderSearchInput } from "@/components/orders/order-search-input";
import { OrderStatusTabs } from "@/components/orders/order-status-tabs";
import { NewOrderForm } from "@/components/orders/new-order-form";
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
      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          {isAdmin ? "Daftar Pesanan" : "Pesanan Saya"}
        </h1>
        <p className="text-sm text-muted-foreground">
          {isAdmin
            ? "Kelola pesanan pelanggan dan perbarui status cucian."
            : "Buat pesanan baru dan pantau status cucian Anda."}
        </p>
      </div>

      {/* Ringkasan angka sederhana */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-lg border border-border bg-card px-4 py-3">
          <p className="text-xs text-muted-foreground">Total</p>
          <p className="mt-1 text-2xl font-bold">{totalItems}</p>
        </div>
        <div className="rounded-lg border border-border bg-card px-4 py-3">
          <p className="text-xs text-muted-foreground">Diproses</p>
          <p className="mt-1 text-2xl font-bold">{activeCount ?? 0}</p>
        </div>
        <div className="rounded-lg border border-border bg-card px-4 py-3">
          <p className="text-xs text-muted-foreground">Siap Diambil</p>
          <p className="mt-1 text-2xl font-bold">{readyCount ?? 0}</p>
        </div>
        <div className="rounded-lg border border-border bg-card px-4 py-3">
          <p className="text-xs text-muted-foreground">Selesai</p>
          <p className="mt-1 text-2xl font-bold">{doneCount ?? 0}</p>
        </div>
      </div>

      <NewOrderForm
        services={(services ?? []) as Service[]}
        tags={(tags ?? []) as Tag[]}
      />

      {/* Filter & Pencarian */}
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
              >
                Reset
              </Link>
            )}
          </div>
        </div>

        <div className="overflow-hidden rounded-lg border border-border bg-card">
          {orderList.length > 0 ? (
            <>
              {/* Mobile list */}
              <div className="divide-y divide-border md:hidden">
                {orderList.map((order) => (
                  <div key={order.id} className="space-y-2 p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-mono text-xs font-semibold text-foreground">
                          {order.order_code}
                        </p>
                        <p className="text-sm font-medium">
                          {order.service?.name ?? "-"}
                        </p>
                        {isAdmin && order.customer?.full_name && (
                          <p className="text-xs text-muted-foreground">
                            {order.customer.full_name}
                          </p>
                        )}
                      </div>
                      <StatusBadge status={order.status} />
                    </div>
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>
                        {order.weight_or_qty} {order.service?.unit ?? ""} ·{" "}
                        <strong className="text-foreground">
                          {formatRupiah(order.total_price)}
                        </strong>
                      </span>
                      <Link
                        href={`/orders/${order.id}`}
                        className={buttonVariants({
                          variant: "outline",
                          size: "sm",
                        })}
                      >
                        {isAdmin ? "Kelola" : "Detail"}
                      </Link>
                    </div>
                  </div>
                ))}
              </div>

              {/* Desktop table */}
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-border bg-muted/40 text-xs font-medium text-muted-foreground">
                    <tr>
                      <th className="px-4 py-3">Kode</th>
                      {isAdmin && <th className="px-4 py-3">Pelanggan</th>}
                      <th className="px-4 py-3">Layanan</th>
                      <th className="px-4 py-3">Jumlah</th>
                      <th className="px-4 py-3">Total</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">Estimasi Selesai</th>
                      <th className="px-4 py-3 text-right">
                        {isAdmin ? "Kelola" : "Detail"}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {orderList.map((order) => (
                      <tr key={order.id} className="hover:bg-muted/25">
                        <td className="px-4 py-3 font-mono text-xs font-semibold">
                          {order.order_code}
                        </td>
                        {isAdmin && (
                          <td className="px-4 py-3 text-xs">
                            {order.customer?.full_name ?? "-"}
                          </td>
                        )}
                        <td className="px-4 py-3">
                          {order.service?.name ?? "-"}
                        </td>
                        <td className="px-4 py-3 text-muted-foreground">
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
                              variant: "outline",
                              size: "sm",
                            })}
                          >
                            {isAdmin ? "Kelola" : "Detail"}
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          ) : (
            <div className="px-4 py-12 text-center">
              <p className="text-sm font-medium text-foreground">
                {hasFilter
                  ? "Tidak ada pesanan yang cocok."
                  : "Belum ada pesanan."}
              </p>
              {hasFilter && (
                <div className="mt-3">
                  <Link
                    href="/dashboard"
                    className={buttonVariants({
                      variant: "outline",
                      size: "sm",
                    })}
                  >
                    Tampilkan Semua
                  </Link>
                </div>
              )}
            </div>
          )}

          {/* Pagination */}
          <div className="flex items-center justify-between border-t border-border px-4 py-3 text-xs text-muted-foreground">
            <span>
              Halaman {page} dari {totalPages} ({totalItems} pesanan)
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
        </div>
      </div>
    </div>
  );
}
