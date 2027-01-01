"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export function MyOrdersAutoRefresh({
  intervalMs = 15000,
}: {
  intervalMs?: number;
}) {
  const router = useRouter();

  useEffect(() => {
    const id = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        router.refresh();
      }
    }, intervalMs);

    const handleFocus = () => router.refresh();
    window.addEventListener("focus", handleFocus);

    return () => {
      window.clearInterval(id);
      window.removeEventListener("focus", handleFocus);
    };
  }, [router, intervalMs]);

  return null;
}
