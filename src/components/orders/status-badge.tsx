"use client";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const STATUS_DOT: Record<string, string> = {
  antri: "bg-amber-500",
  dicuci: "bg-sky-500 animate-pulse",
  setrika: "bg-violet-500 animate-pulse",
  siap_diambil: "bg-emerald-500",
  selesai: "bg-slate-400",
};

import { ORDER_STATUS_LABEL, type OrderStatus } from "@/types/database";

const STATUS_VARIANT: Record<
  OrderStatus,
  "amber" | "sky" | "violet" | "emerald" | "slate"
> = {
  antri: "amber",
  dicuci: "sky",
  setrika: "violet",
  siap_diambil: "emerald",
  selesai: "slate",
};

export function StatusBadge({ status }: { status: OrderStatus }) {
  return (
    <Badge
      variant={STATUS_VARIANT[status] ?? "slate"}
      className="inline-flex items-center gap-1.5 font-medium"
    >
      <span
        className={cn(
          "h-1.5 w-1.5 rounded-full",
          STATUS_DOT[status] ?? "bg-slate-400"
        )}
      />
      {ORDER_STATUS_LABEL[status] ?? status}
    </Badge>
  );
}
