import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { formatRupiah, formatDateTime } from "@/lib/utils";
import type { Order } from "@/types/database";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { StatusBadge } from "@/components/orders/status-badge";
import { OptimisticStatusControl } from "@/components/orders/optimistic-status-control";
import { MotionFadeIn } from "@/components/motion/motion-primitives";

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("orders")
    .select(
      "id, order_code, customer_id, service_id, weight_or_qty, total_price, status, notes, due_at, created_at, updated_at, service:services(id, name, unit, price), order_tags(tag:tags(id, name, color))"
    )
    .eq("id", id)
    .single();

  if (error || !data) {
    notFound();
  }

  const order = data as unknown as Order;

  return (
    <MotionFadeIn className="space-y-6">
      <div>
        <Link
          href="/dashboard"
          className={buttonVariants({ variant: "ghost", size: "sm" })}
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Dashboard
        </Link>
      </div>

      <Card>
        <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle className="font-mono text-xl">
              {order.order_code}
            </CardTitle>
            <CardDescription>
              Dibuat pada {formatDateTime(order.created_at)}
            </CardDescription>
          </div>
          <StatusBadge status={order.status} />
        </CardHeader>

        <CardContent className="space-y-6">
          <div className="grid gap-4 rounded-xl border border-border bg-muted/30 p-4 sm:grid-cols-3">
            <div>
              <p className="text-xs text-muted-foreground">Layanan</p>
              <p className="mt-1 font-medium">{order.service?.name ?? "-"}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Berat / Jumlah</p>
              <p className="mt-1 font-medium">
                {order.weight_or_qty} {order.service?.unit ?? ""}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Total Harga</p>
              <p className="mt-1 font-bold text-primary">
                {formatRupiah(order.total_price)}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Estimasi Selesai</p>
              <p className="mt-1 text-sm">{formatDateTime(order.due_at)}</p>
            </div>
            <div className="sm:col-span-2">
              <p className="text-xs text-muted-foreground">Catatan</p>
              <p className="mt-1 text-sm">
                {order.notes || "Tidak ada catatan khusus."}
              </p>
            </div>
          </div>

          {order.order_tags && order.order_tags.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-muted-foreground">
                Label:
              </span>
              {order.order_tags.map(({ tag }) => (
                <Badge key={tag.id} variant="outline">
                  {tag.name}
                </Badge>
              ))}
            </div>
          )}

          <div className="space-y-2 border-t border-border pt-4">
            <p className="text-sm font-medium">
              Perbarui Status Pesanan (Optimistic UI)
            </p>
            <OptimisticStatusControl
              orderId={order.id}
              initialStatus={order.status}
            />
          </div>
        </CardContent>
      </Card>
    </MotionFadeIn>
  );
}
