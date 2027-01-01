"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { weighOrder } from "@/actions/orders";
import { formatDateTime } from "@/lib/utils";
import type { Order } from "@/types/database";

export function PendingWeighCard({ order }: { order: Order }) {
  const router = useRouter();
  const [weight, setWeight] = useState("");
  const [isPending, startTransition] = useTransition();

  const unitLabel = order.service?.unit ?? "kg";
  const customerName =
    order.customer_name || order.customer?.full_name || order.order_code;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const num = parseFloat(weight);
    if (!Number.isFinite(num) || num <= 0) {
      toast.error("Masukkan berat/jumlah yang valid.");
      return;
    }

    startTransition(async () => {
      const res = await weighOrder(order.id, num);
      if (res.success) {
        toast.success(res.message);
        router.refresh();
      } else {
        toast.error(res.message);
      }
    });
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-3 rounded-[12px] border border-[#dcebe5] bg-[#f1f7f4] p-4 sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="min-w-0 space-y-0.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-xs font-medium text-[#0f5f52]">
            {order.order_code}
          </span>
          <span className="rounded-full bg-[#c8f7c5] px-2.5 py-0.5 text-xs font-medium text-[#10231f]">
            Menunggu ditimbang
          </span>
        </div>
        <p className="truncate text-[17px] font-medium text-[#10231f]">
          {customerName} — {order.service?.name ?? "Layanan"}
        </p>
        <p className="text-xs text-[#4a625c]">
          {order.customer_phone || "-"} · {formatDateTime(order.created_at)}
        </p>
      </div>

      <div className="flex items-center gap-2">
        <input
          type="number"
          step={unitLabel === "pcs" ? "1" : "0.5"}
          min={unitLabel === "pcs" ? "1" : "0.5"}
          max="500"
          required
          value={weight}
          onChange={(e) => setWeight(e.target.value)}
          placeholder={`Berat (${unitLabel})`}
          className="w-28 rounded-[10px] border border-[#dcebe5] bg-white px-3 py-2 text-sm text-[#10231f] focus:border-[#0f5f52] focus:outline-none"
        />
        <button
          type="submit"
          disabled={isPending}
          className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-[#0f5f52] px-4 py-2 text-center text-sm font-medium text-white hover:bg-[#0c4f44] disabled:opacity-60"
        >
          {isPending && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
          Simpan
        </button>
      </div>
    </form>
  );
}
