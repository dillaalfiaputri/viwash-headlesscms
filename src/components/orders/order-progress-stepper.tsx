import {
  Clock,
  Droplets,
  Sparkles,
  PackageCheck,
  CheckCircle2,
  Check,
} from "lucide-react";
import {
  ORDER_STATUS_LIST,
  ORDER_STATUS_LABEL,
  type OrderStatus,
} from "@/types/database";
import { cn } from "@/lib/utils";

const STEP_ICON: Record<OrderStatus, typeof Clock> = {
  antri: Clock,
  dicuci: Droplets,
  setrika: Sparkles,
  siap_diambil: PackageCheck,
  selesai: CheckCircle2,
};

const STEP_DESC: Record<OrderStatus, string> = {
  antri: "Menunggu antrian pencucian",
  dicuci: "Sedang dicuci & dikeringkan",
  setrika: "Disetrika uap & dilipat rapi",
  siap_diambil: "Cucian siap diambil di outlet",
  selesai: "Pesanan telah diterima pelanggan",
};

export function OrderProgressStepper({ status }: { status: OrderStatus }) {
  const currentIndex = ORDER_STATUS_LIST.indexOf(status);

  return (
    <div className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-5">
        {ORDER_STATUS_LIST.map((step, idx) => {
          const Icon = STEP_ICON[step];
          const isCompleted = idx < currentIndex;
          const isCurrent = idx === currentIndex;

          return (
            <div
              key={step}
              className={cn(
                "relative flex items-start gap-3 rounded-xl border p-3.5 transition-all sm:flex-col sm:gap-2.5",
                isCurrent
                  ? "border-primary/40 bg-primary/5 shadow-xs ring-1 ring-primary/20"
                  : isCompleted
                  ? "border-emerald-200/80 bg-emerald-50/40"
                  : "border-border/70 bg-muted/20 opacity-65"
              )}
            >
              <div className="flex items-center justify-between sm:w-full">
                <div
                  className={cn(
                    "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-semibold transition-colors",
                    isCurrent
                      ? "bg-primary text-primary-foreground shadow-xs"
                      : isCompleted
                      ? "bg-emerald-600 text-white"
                      : "bg-muted text-muted-foreground"
                  )}
                >
                  {isCompleted ? (
                    <Check className="h-4 w-4" />
                  ) : (
                    <Icon className="h-4 w-4" />
                  )}
                </div>
                <span
                  className={cn(
                    "hidden text-[11px] font-semibold uppercase tracking-wider sm:inline",
                    isCurrent
                      ? "text-primary"
                      : isCompleted
                      ? "text-emerald-700"
                      : "text-muted-foreground"
                  )}
                >
                  0{idx + 1}
                </span>
              </div>

              <div className="min-w-0 flex-1">
                <p
                  className={cn(
                    "text-xs font-semibold leading-tight",
                    isCurrent
                      ? "text-primary"
                      : isCompleted
                      ? "text-foreground"
                      : "text-muted-foreground"
                  )}
                >
                  {ORDER_STATUS_LABEL[step]}
                </p>
                <p className="mt-0.5 text-[11px] leading-snug text-muted-foreground">
                  {STEP_DESC[step]}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
