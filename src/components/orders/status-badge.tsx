import { Badge } from "@/components/ui/badge";
import { ORDER_STATUS_LABEL, type OrderStatus } from "@/types/database";

const STATUS_VARIANT: Record<
  OrderStatus,
  "amber" | "sky" | "violet" | "emerald" | "slate"
> = {
  menunggu_ditimbang: "slate",
  antri: "amber",
  dicuci: "sky",
  setrika: "violet",
  siap_diambil: "emerald",
  selesai: "slate",
};

export function StatusBadge({ status }: { status: OrderStatus }) {
  return (
    <Badge variant={STATUS_VARIANT[status] ?? "slate"} className="rounded-md">
      {ORDER_STATUS_LABEL[status] ?? status}
    </Badge>
  );
}
