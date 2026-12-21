import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  CalendarClock,
  FileText,
  Layers,
  Scale,
  ShieldCheck,
  Tag as TagIcon,
  User,
  Info,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { formatRupiah, formatDateTime } from "@/lib/utils";
import type { Order, UserRole } from "@/types/database";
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
import { OrderProgressStepper } from "@/components/orders/order-progress-stepper";
import { DeleteOrderButton } from "@/components/orders/delete-order-button";
import { MotionFadeIn } from "@/components/motion/motion-primitives";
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

  // Proteksi tambahan di sisi server apabila bukan admin dan bukan pemilik pesanan
  if (!isAdmin && user && order.customer_id !== user.id) {
    notFound();
  }

  return (
    <MotionFadeIn className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/dashboard"
          className={buttonVariants({ variant: "ghost", size: "sm" })}
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Dashboard
        </Link>

        {isAdmin && (
          <DeleteOrderButton orderId={order.id} orderCode={order.order_code} />
        )}
      </div>

      <Card className="overflow-hidden border-border/80">
        <CardHeader className="flex flex-col gap-3 border-b border-border/60 bg-gradient-to-r from-primary/5 via-card to-card sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <CardTitle className="font-mono text-xl font-bold tracking-tight text-foreground sm:text-2xl">
                {order.order_code}
              </CardTitle>
              <StatusBadge status={order.status} />
            </div>
            <CardDescription className="text-xs sm:text-sm">
              Dibuat pada {formatDateTime(order.created_at)} &bull; Terakhir
              diperbarui {formatDateTime(order.updated_at)}
            </CardDescription>
          </div>

          <div className="rounded-xl border border-primary/20 bg-primary/5 px-4 py-2.5 text-left sm:text-right">
            <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
              Total Pembayaran
            </p>
            <p className="text-xl font-bold tracking-tight text-primary">
              {formatRupiah(order.total_price)}
            </p>
          </div>
        </CardHeader>

        <CardContent className="space-y-6 pt-6">
          {/* Pelacakan Tahapan Cucian (Tampil untuk Member & Admin) */}
          <div className="space-y-2.5">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Progres Pengerjaan Cucian
            </h2>
            <OrderProgressStepper status={order.status} />
          </div>

          {/* Ringkasan Detail Pesanan */}
          <div className="grid gap-4 rounded-xl border border-border/80 bg-muted/25 p-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-card text-primary shadow-2xs border border-border/60">
                <Layers className="h-4 w-4" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Paket Layanan</p>
                <p className="mt-0.5 text-sm font-semibold">
                  {order.service?.name ?? "-"}
                </p>
                {order.service && (
                  <p className="text-xs text-muted-foreground">
                    {formatRupiah(order.service.price)} / {order.service.unit}
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-card text-primary shadow-2xs border border-border/60">
                <Scale className="h-4 w-4" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Berat / Jumlah</p>
                <p className="mt-0.5 text-sm font-semibold">
                  {order.weight_or_qty} {order.service?.unit ?? ""}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-card text-primary shadow-2xs border border-border/60">
                <CalendarClock className="h-4 w-4" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Estimasi Selesai</p>
                <p className="mt-0.5 text-sm font-semibold">
                  {formatDateTime(order.due_at)}
                </p>
              </div>
            </div>

            {isAdmin && order.customer && (
              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-card text-primary shadow-2xs border border-border/60">
                  <User className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Pelanggan</p>
                  <p className="mt-0.5 text-sm font-semibold">
                    {order.customer.full_name}
                  </p>
                  {order.customer.phone && (
                    <p className="text-xs text-muted-foreground">
                      {order.customer.phone}
                    </p>
                  )}
                </div>
              </div>
            )}

            <div className="flex items-start gap-3 sm:col-span-2">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-card text-primary shadow-2xs border border-border/60">
                <FileText className="h-4 w-4" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Catatan Khusus</p>
                <p className="mt-0.5 text-sm">
                  {order.notes || "Tidak ada instruksi atau catatan tambahan."}
                </p>
              </div>
            </div>
          </div>

          {/* Label / Tag Pesanan */}
          {order.order_tags && order.order_tags.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                <TagIcon className="h-3.5 w-3.5" />
                Label Penanganan:
              </span>
              {order.order_tags.map(({ tag }) => (
                <Badge
                  key={tag.id}
                  variant="outline"
                  className="inline-flex items-center gap-1.5 bg-card"
                >
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: tag.color || "#0ea5e9" }}
                  />
                  {tag.name}
                </Badge>
              ))}
            </div>
          )}

          {/* Kontrol Aksi: HANYA tampil untuk Admin, disembunyikan sepenuhnya dari Member */}
          {isAdmin ? (
            <div className="space-y-3 rounded-xl border border-primary/20 bg-primary/5 p-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-primary" />
                  <p className="text-sm font-semibold text-foreground">
                    Kontrol Operasional Admin — Perbarui Status Cucian
                  </p>
                </div>
                <Badge variant="default" className="text-[10px]">
                  Khusus Admin
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground">
                Klik tahapan di bawah untuk memperbarui status pesanan secara
                instan.
              </p>
              <OptimisticStatusControl
                orderId={order.id}
                initialStatus={order.status}
              />
            </div>
          ) : (
            <div className="flex items-start gap-3 rounded-xl border border-border/80 bg-muted/30 p-3.5 text-xs text-muted-foreground">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              <p>
                Status cucian diperbarui langsung oleh petugas operasional
                ViWash di setiap tahapan pengerjaan. Saat status berubah menjadi{" "}
                <strong className="font-semibold text-foreground">
                  Siap Diambil
                </strong>
                , Anda dapat mengambil cucian di outlet dengan menunjukkan kode{" "}
                <span className="font-mono font-semibold text-foreground">
                  {order.order_code}
                </span>
                .
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </MotionFadeIn>
  );
}
