import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { formatRupiah, formatDateTime } from "@/lib/utils";
import type { Order, UserRole } from "@/types/database";
import { buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { StatusBadge } from "@/components/orders/status-badge";
import { OptimisticStatusControl } from "@/components/orders/optimistic-status-control";
import { OrderProgressStepper } from "@/components/orders/order-progress-stepper";
import { DeleteOrderButton } from "@/components/orders/delete-order-button";
import { orderIdSchema } from "@/lib/validations/order";

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const idParsed = orderIdSchema.safeParse(id);
  if (!idParsed.success) {
    notFound();
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const [{ data: profile }, { data, error }] = await Promise.all([
    user
      ? supabase
          .from("profiles")
          .select("role")
          .eq("id", user.id)
          .single()
      : Promise.resolve({ data: null }),
    supabase
      .from("orders")
      .select(
        "id, order_code, customer_id, service_id, weight_or_qty, total_price, status, notes, due_at, created_at, updated_at, service:services(id, name, unit, price), customer:profiles(id, full_name, phone), order_tags(tag:tags(id, name, color))"
      )
      .eq("id", idParsed.data)
      .single(),
  ]);

  if (error || !data) {
    notFound();
  }

  const role: UserRole = (profile?.role as UserRole) ?? "member";
  const isAdmin = role === "admin";
  const order = data as unknown as Order;

  if (!isAdmin && user && order.customer_id !== user.id) {
    notFound();
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <Link
          href="/dashboard"
          className={buttonVariants({ variant: "outline", size: "sm" })}
        >
          Kembali
        </Link>

        {isAdmin && (
          <DeleteOrderButton orderId={order.id} orderCode={order.order_code} />
        )}
      </div>

      <section className="space-y-6 rounded-lg border border-border bg-card p-5 sm:p-6">
        <div className="flex flex-col gap-3 border-b border-border pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="font-mono text-xl font-bold text-foreground">
                {order.order_code}
              </h1>
              <StatusBadge status={order.status} />
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              Dibuat {formatDateTime(order.created_at)}
            </p>
          </div>
          <div className="sm:text-right">
            <p className="text-xs text-muted-foreground">Total Biaya</p>
            <p className="text-lg font-bold text-foreground">
              {formatRupiah(order.total_price)}
            </p>
          </div>
        </div>

        <div className="space-y-2">
          <h2 className="text-xs font-medium text-muted-foreground">
            Tahapan Cucian
          </h2>
          <OrderProgressStepper status={order.status} />
        </div>

        <dl className="grid gap-4 border-t border-border pt-4 text-sm sm:grid-cols-3">
          <div>
            <dt className="text-xs text-muted-foreground">Layanan</dt>
            <dd className="mt-0.5 font-medium">{order.service?.name ?? "-"}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">Jumlah</dt>
            <dd className="mt-0.5 font-medium">
              {order.weight_or_qty} {order.service?.unit ?? ""}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">Estimasi Selesai</dt>
            <dd className="mt-0.5">{formatDateTime(order.due_at)}</dd>
          </div>
          {isAdmin && order.customer && (
            <div>
              <dt className="text-xs text-muted-foreground">Pelanggan</dt>
              <dd className="mt-0.5 font-medium">{order.customer.full_name}</dd>
            </div>
          )}
          <div className="sm:col-span-2">
            <dt className="text-xs text-muted-foreground">Catatan</dt>
            <dd className="mt-0.5 text-muted-foreground">
              {order.notes || "-"}
            </dd>
          </div>
        </dl>

        {order.order_tags && order.order_tags.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 border-t border-border pt-4">
            <span className="text-xs text-muted-foreground">Label:</span>
            {order.order_tags.map(({ tag }) => (
              <Badge key={tag.id} variant="outline" className="rounded-md">
                {tag.name}
              </Badge>
            ))}
          </div>
        )}

        {/* Kontrol status hanya tampil untuk admin; member tidak punya tombol aksi */}
        {isAdmin && (
          <div className="space-y-2.5 border-t border-border pt-4">
            <p className="text-sm font-medium text-foreground">
              Perbarui Status Pesanan
            </p>
            <OptimisticStatusControl
              orderId={order.id}
              initialStatus={order.status}
            />
          </div>
        )}
      </section>
    </div>
  );
}
