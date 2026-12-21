"use client";

import { useOptimistic, useTransition } from "react";
import { toast } from "sonner";
import { updateOrderStatus } from "@/actions/orders";
import {
  ORDER_STATUS_LIST,
  ORDER_STATUS_LABEL,
  type OrderStatus,
} from "@/types/database";
import { Button } from "@/components/ui/button";

export function OptimisticStatusControl({
  orderId,
  initialStatus,
}: {
  orderId: string;
  initialStatus: OrderStatus;
}) {
  const [isPending, startTransition] = useTransition();
  const [optimisticStatus, setOptimisticStatus] = useOptimistic(
    initialStatus,
    (_current, next: OrderStatus) => next
  );

  function handleChange(nextStatus: OrderStatus) {
    if (nextStatus === optimisticStatus) return;
    startTransition(async () => {
      setOptimisticStatus(nextStatus);
      const res = await updateOrderStatus(orderId, nextStatus);
      if (res.success) {
        toast.success(`Status diubah ke ${ORDER_STATUS_LABEL[nextStatus]}`);
      } else {
        toast.error(res.message ?? "Gagal mengubah status.");
      }
    });
  }

  return (
    <div className="flex flex-wrap gap-2">
      {ORDER_STATUS_LIST.map((status) => {
        const active = optimisticStatus === status;
        return (
          <Button
            key={status}
            type="button"
            size="sm"
            variant={active ? "default" : "outline"}
            disabled={isPending}
            onClick={() => handleChange(status)}
          >
            {ORDER_STATUS_LABEL[status]}
          </Button>
        );
      })}
    </div>
  );
}
