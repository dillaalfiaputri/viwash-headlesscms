"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { ORDER_STATUS_LABEL, type OrderStatus } from "@/types/database";

const TABS: { key: "all" | OrderStatus; label: string }[] = [
  { key: "all", label: "Semua" },
  { key: "antri", label: ORDER_STATUS_LABEL.antri },
  { key: "dicuci", label: ORDER_STATUS_LABEL.dicuci },
  { key: "setrika", label: ORDER_STATUS_LABEL.setrika },
  { key: "siap_diambil", label: ORDER_STATUS_LABEL.siap_diambil },
  { key: "selesai", label: ORDER_STATUS_LABEL.selesai },
];

export function OrderStatusTabs() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const reduced = useReducedMotion();
  const active = searchParams.get("status") ?? "all";

  function selectStatus(status: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (status === "all") {
      params.delete("status");
    } else {
      params.set("status", status);
    }
    params.set("page", "1");
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  }

  return (
    <div className="flex flex-wrap gap-1 rounded-xl border border-border bg-muted/60 p-1">
      {TABS.map((tab) => {
        const isActive = active === tab.key;
        return (
          <button
            key={tab.key}
            type="button"
            onClick={() => selectStatus(tab.key)}
            className={`relative rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              isActive
                ? "text-foreground"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {isActive && (
              <motion.span
                layoutId="status-tab-pill"
                transition={
                  reduced
                    ? { duration: 0 }
                    : { type: "spring", stiffness: 420, damping: 32 }
                }
                className="absolute inset-0 rounded-lg bg-card shadow-xs"
              />
            )}
            <span className="relative z-10">{tab.label}</span>
          </button>
        );
      })}
    </div>
  );
}
