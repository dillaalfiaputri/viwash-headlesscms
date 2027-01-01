"use client";

import { useOptimistic, useTransition } from "react";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { updateOrderStatus } from "@/actions/orders";
import { formatDateTime } from "@/lib/utils";
import {
  ORDER_STATUS_LIST,
  ORDER_STATUS_LABEL,
  type OrderStatus,
} from "@/types/database";

const STATUS_HISTORY_TEXT: Record<OrderStatus, string> = {
  menunggu_ditimbang: "Menunggu ditimbang oleh kasir",
  antri: "Pesanan masuk antrean",
  dicuci: "Sedang dicuci",
  setrika: "Sedang disetrika",
  siap_diambil: "Siap diambil",
  selesai: "Pesanan selesai",
};

export function OrderStatusHistory({
  orderId,
  initialStatus,
  isAdmin,
  createdAt,
  updatedAt,
}: {
  orderId: string;
  initialStatus: OrderStatus;
  isAdmin: boolean;
  createdAt?: string;
  updatedAt?: string;
}) {
  const [isPending, startTransition] = useTransition();
  const [optimisticStatus, setOptimisticStatus] = useOptimistic(
    initialStatus,
    (_current, next: OrderStatus) => next
  );

  const currentIndex = ORDER_STATUS_LIST.indexOf(optimisticStatus);
  const completedStatuses = ORDER_STATUS_LIST.slice(0, currentIndex + 1);
  const nextStatus =
    currentIndex < ORDER_STATUS_LIST.length - 1
      ? ORDER_STATUS_LIST[currentIndex + 1]
      : null;
  const remainingStatuses = ORDER_STATUS_LIST.slice(currentIndex + 1);

  // Once weighed, never allow returning to menunggu_ditimbang
  const selectableStatuses = ORDER_STATUS_LIST.filter((s) =>
    optimisticStatus !== "menunggu_ditimbang"
      ? s !== "menunggu_ditimbang"
      : true
  );

  function handleChange(next: OrderStatus) {
    if (next === optimisticStatus) return;

    const nextIdx = ORDER_STATUS_LIST.indexOf(next);
    const isBackward = nextIdx < currentIndex;
    const isSkip = nextIdx - currentIndex > 1;

    if (isBackward || isSkip) {
      const actionText = isBackward
        ? `Mundurkan status ke "${ORDER_STATUS_LABEL[next]}"?`
        : `Lompati tahapan dan ubah langsung ke "${ORDER_STATUS_LABEL[next]}"?`;
      if (!window.confirm(actionText)) return;
    }

    startTransition(async () => {
      setOptimisticStatus(next);
      const res = await updateOrderStatus(orderId, next);
      if (res.success) {
        toast.success(`Status diubah ke ${ORDER_STATUS_LABEL[next]}`);
      } else {
        toast.error(res.message ?? "Gagal mengubah status.");
      }
    });
  }

  return (
    <div className="flex flex-col gap-5">
      {/* Status bubble history card with timestamps */}
      <div className="flex w-full flex-col gap-3 rounded-[16px] bg-[#dcebe5] p-4 sm:p-6">
        {completedStatuses.map((status, idx) => {
          const isFirst = idx === 0;
          const isLast = idx === completedStatuses.length - 1;
          const timeLabel = isLast
            ? updatedAt
              ? formatDateTime(updatedAt)
              : null
            : isFirst && createdAt
              ? formatDateTime(createdAt)
              : null;

          return (
            <div key={status} className="flex w-full flex-col items-start gap-1">
              <div className="rounded-[18px] bg-white px-4 py-2.5 text-[16px] text-[#10231f] sm:text-[18px]">
                {STATUS_HISTORY_TEXT[status]}
              </div>
              {timeLabel && (
                <span className="px-2 text-xs text-[#4a625c]">
                  {timeLabel}
                </span>
              )}
            </div>
          );
        })}

        {remainingStatuses.length > 0 ? (
          <p className="pt-1 text-[14px] text-[#4a625c] sm:text-[16px]">
            Berikutnya:{" "}
            {remainingStatuses
              .map((s) => ORDER_STATUS_LABEL[s].toLowerCase())
              .join(", lalu ")}
          </p>
        ) : (
          <p className="pt-1 text-[14px] text-[#4a625c] sm:text-[16px]">
            Semua tahapan sudah selesai.
          </p>
        )}
      </div>

      {/* Primary next-step button & jump controls (hidden while menunggu_ditimbang because weighing is primary) */}
      {isAdmin && optimisticStatus !== "menunggu_ditimbang" && (
        <div className="flex flex-col gap-4">
          {nextStatus && (
            <button
              type="button"
              disabled={isPending}
              onClick={() => handleChange(nextStatus)}
              className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#0f5f52] px-6 py-3.5 text-center text-[17px] font-medium text-white transition-colors hover:bg-[#0c4f44] disabled:cursor-not-allowed disabled:opacity-60 sm:w-fit"
            >
              {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
              Tandai: {ORDER_STATUS_LABEL[nextStatus]}
            </button>
          )}

          <div className="flex flex-wrap items-center gap-2">
            <span className="w-full text-sm text-[#4a625c] sm:w-auto">
              Ubah status lain:
            </span>
            {selectableStatuses.map((status) => {
              const active = optimisticStatus === status;
              return (
                <button
                  key={status}
                  type="button"
                  disabled={isPending || active}
                  onClick={() => handleChange(status)}
                  className={`cursor-pointer rounded-full px-3.5 py-1.5 text-center text-sm transition-colors disabled:cursor-default ${
                    active
                      ? "bg-[#c8f7c5] font-medium text-[#10231f]"
                      : "bg-white text-[#4a625c] hover:bg-[#dcebe5] hover:text-[#10231f]"
                  }`}
                >
                  {ORDER_STATUS_LABEL[status]}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
