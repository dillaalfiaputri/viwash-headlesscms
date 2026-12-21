"use client";

import { useOptimistic, useTransition } from "react";
import { toast } from "sonner";
import { Check, Loader2 } from "lucide-react";
import { updateOrderStatus } from "@/actions/orders";
import {
  ORDER_STATUS_LIST,
  ORDER_STATUS_LABEL,
  type OrderStatus,
} from "@/types/database";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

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
    <div className="flex flex-wrap items-center gap-2">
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
            className={cn(
              "transition-all",
              active && "shadow-xs ring-2 ring-primary/20"
            )}
          >
            {active && <Check className="h-3.5 w-3.5" />}
            {ORDER_STATUS_LABEL[status]}
          </Button>
        );
      })}
      {isPending && (
        <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
          <Loader2 className="h-3.5 w-3.5 animate-spin text-primary" />
          Menyimpan...
        </span>
      )}
    </div>
  );
}
