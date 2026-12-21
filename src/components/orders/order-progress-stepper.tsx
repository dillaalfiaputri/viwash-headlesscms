import {
  ORDER_STATUS_LIST,
  ORDER_STATUS_LABEL,
  type OrderStatus,
} from "@/types/database";
import { cn } from "@/lib/utils";

export function OrderProgressStepper({ status }: { status: OrderStatus }) {
  const currentIndex = ORDER_STATUS_LIST.indexOf(status);

  return (
    <ol className="grid grid-cols-2 gap-2 sm:grid-cols-5">
      {ORDER_STATUS_LIST.map((step, idx) => {
        const isCompleted = idx < currentIndex;
        const isCurrent = idx === currentIndex;

        return (
          <li
            key={step}
            className={cn(
              "rounded-md border px-3 py-2 text-xs",
              isCurrent
                ? "border-primary bg-primary/5 font-semibold text-primary"
                : isCompleted
                ? "border-border bg-muted/40 text-foreground"
                : "border-border/60 text-muted-foreground"
            )}
          >
            <span className="block text-[11px] opacity-75">
              Tahap {idx + 1}
            </span>
            <span>{ORDER_STATUS_LABEL[step]}</span>
          </li>
        );
      })}
    </ol>
  );
}
