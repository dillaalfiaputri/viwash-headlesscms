"use client";

import Link from "next/link";
import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { updateOrderStatus } from "@/actions/orders";
import { formatDateTime, formatRupiah } from "@/lib/utils";
import {
  ORDER_STATUS_LIST,
  ORDER_STATUS_LABEL,
  type Order,
  type OrderStatus,
} from "@/types/database";

export function OrderBoardCard({
  order,
  canEditStatus,
}: {
  order: Order;
  canEditStatus: boolean;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const customerName =
    order.customer_name || order.customer?.full_name || order.order_code;
  const qtyText = `${order.weight_or_qty} ${order.service?.unit ?? ""}`.trim();
  const serviceName = order.service?.name ?? "Layanan";

  const currentIdx = ORDER_STATUS_LIST.indexOf(order.status);
  const nextStatus: OrderStatus | null =
    currentIdx >= 0 && currentIdx < ORDER_STATUS_LIST.length - 1
      ? ORDER_STATUS_LIST[currentIdx + 1]
      : null;

  function handleAdvance() {
    if (!nextStatus) return;
    startTransition(async () => {
      const res = await updateOrderStatus(order.id, nextStatus);
      if (res.success) {
        toast.success(
          `${order.order_code} → ${ORDER_STATUS_LABEL[nextStatus]}`
        );
        router.refresh();
      } else {
        toast.error(res.message ?? "Gagal mengubah status.");
      }
    });
  }

  return (
    <article className="flex flex-col gap-2.5 rounded-[12px] bg-[#FCE7F3] p-4 text-[#500724]">
      <Link href={`/orders/${order.id}`} className="flex flex-col gap-1 group">
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-xs font-medium text-[#BE185D]">
            {order.order_code}
          </span>
          <span className="text-sm font-medium text-[#BE185D]">
            {formatRupiah(order.total_price)}
          </span>
        </div>

        <p className="truncate text-[19px] font-medium leading-snug group-hover:underline">
          {customerName}
        </p>

        <p className="text-[15px] font-normal text-[#500724]/85">
          {qtyText} · {serviceName}
        </p>

        <p className="text-xs text-[#831843]">
          Selesai: {formatDateTime(order.due_at)}
        </p>
      </Link>

      {canEditStatus && nextStatus && (
        <button
          type="button"
          disabled={isPending}
          onClick={handleAdvance}
          className="mt-1 inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-full bg-[#BE185D] px-3 py-2 text-center text-sm font-medium text-white transition-colors hover:bg-[#9D174D] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPending && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
          Tandai: {ORDER_STATUS_LABEL[nextStatus]}
        </button>
      )}
    </article>
  );
}
