import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { formatRupiah, formatDateTime } from "@/lib/utils";
import type { Order, Service, UserRole } from "@/types/database";
import { OrderStatusHistory } from "@/components/orders/order-status-history";
import { PendingWeighCard } from "@/components/orders/pending-weigh-card";
import { EditOrderForm } from "@/components/orders/edit-order-form";
import { DeleteOrderButton } from "@/components/orders/delete-order-button";
import { orderIdSchema } from "@/lib/validations/order";

export const metadata: Metadata = {
  title: "Detail Pesanan — viwash",
};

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

  const [{ data: profile }, { data, error }, { data: services }] =
    await Promise.all([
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
          "id, order_code, customer_id, customer_name, customer_phone, service_id, weight_or_qty, total_price, status, notes, due_at, created_at, updated_at, service:services(id, name, unit, price), customer:profiles(id, full_name, phone), order_tags(tag:tags(id, name, color))"
        )
        .eq("id", idParsed.data)
        .single(),
      supabase.from("services").select("*").eq("is_active", true).order("price"),
    ]);

  if (error || !data) {
    notFound();
  }

  const role: UserRole = (profile?.role as UserRole) ?? "member";
  const isAdmin = role === "admin";
  const isStaff = role === "admin" || role === "kasir";
  const order = data as unknown as Order;

  if (!isStaff && user && order.customer_id !== user.id) {
    notFound();
  }

  const customerName =
    order.customer_name || order.customer?.full_name || order.order_code;
  const customerPhone = order.customer_phone || order.customer?.phone || "-";
  const backHref = isStaff ? "/dashboard" : "/my-orders";
  const backLabel = isStaff ? "← Papan pesanan" : "← Pesanan saya";

  return (
    <div className="mx-auto flex w-full max-w-[1140px] flex-col gap-5 sm:gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href={backHref}
          className="inline-flex items-center justify-center rounded-full bg-white px-4 py-2 text-center text-sm font-medium text-[#500724] transition-colors hover:bg-[#FBCFE8]"
        >
          {backLabel}
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          {isStaff && (
            <EditOrderForm
              order={order}
              services={(services ?? []) as Service[]}
            />
          )}
          {isAdmin && (
            <DeleteOrderButton
              orderId={order.id}
              orderCode={order.order_code}
            />
          )}
        </div>
      </div>

      <h1 className="text-[28px] font-medium leading-tight text-[#500724] sm:text-[38px]">
        Pesanan {customerName}
      </h1>

      {/* Two-column layout on desktop: status left, details right */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        <div className="flex flex-col gap-4 lg:col-span-7">
          {isStaff && order.status === "menunggu_ditimbang" && (
            <div className="rounded-[16px] bg-white p-4 sm:p-5">
              <p className="mb-3 text-sm font-medium text-[#BE185D]">
                Aksi utama: Timbang cucian untuk menghitung total dan
                memasukkan ke Antri
              </p>
              <PendingWeighCard order={order} />
            </div>
          )}

          <OrderStatusHistory
            orderId={order.id}
            initialStatus={order.status}
            isAdmin={isStaff}
            createdAt={order.created_at}
            updatedAt={order.updated_at}
          />
        </div>

        {/* Details card (right column on desktop) */}
        <section className="grid grid-cols-1 gap-4 rounded-[16px] bg-white p-5 sm:grid-cols-2 sm:p-6 lg:col-span-5 lg:grid-cols-1">
          <div>
            <p className="text-sm text-[#831843]">Nomor pesanan</p>
            <p className="mt-0.5 font-mono text-base font-medium text-[#500724]">
              {order.order_code}
            </p>
          </div>
          <div>
            <p className="text-sm text-[#831843]">Total biaya</p>
            <p className="mt-0.5 text-2xl font-medium text-[#BE185D]">
              {order.status === "menunggu_ditimbang"
                ? "Menyusul setelah ditimbang"
                : formatRupiah(order.total_price)}
            </p>
          </div>
          <div>
            <p className="text-sm text-[#831843]">Nomor HP</p>
            <p className="mt-0.5 text-base text-[#500724]">{customerPhone}</p>
          </div>
          <div>
            <p className="text-sm text-[#831843]">Layanan &amp; jumlah</p>
            <p className="mt-0.5 text-base font-medium text-[#500724]">
              {order.service?.name ?? "-"} ·{" "}
              {order.weight_or_qty != null
                ? `${order.weight_or_qty} ${order.service?.unit ?? ""}`
                : "Belum ditimbang"}
            </p>
          </div>
          <div>
            <p className="text-sm text-[#831843]">Perkiraan selesai</p>
            <p className="mt-0.5 text-base text-[#500724]">
              {order.due_at ? formatDateTime(order.due_at) : "-"}
            </p>
          </div>
          <div>
            <p className="text-sm text-[#831843]">Dibuat</p>
            <p className="mt-0.5 text-base text-[#500724]">
              {formatDateTime(order.created_at)}
            </p>
          </div>
          {order.notes && (
            <div>
              <p className="text-sm text-[#831843]">Catatan</p>
              <p className="mt-0.5 text-base text-[#500724]">{order.notes}</p>
            </div>
          )}
          {order.order_tags && order.order_tags.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm text-[#831843]">Label:</span>
              {order.order_tags.map(({ tag }) => (
                <span
                  key={tag.id}
                  className="rounded-full bg-[#FCE7F3] px-3 py-1 text-xs font-medium text-[#500724]"
                >
                  {tag.name}
                </span>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
