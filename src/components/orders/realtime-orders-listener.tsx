"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export function RealtimeOrdersListener({
  customerId,
}: {
  customerId?: string;
}) {
  const router = useRouter();

  useEffect(() => {
    const supabase = createClient();
    const channelName = customerId
      ? `orders-customer-${customerId}`
      : "orders-board-live";

    const filter = customerId
      ? `customer_id=eq.${customerId}`
      : undefined;

    const channel = supabase
      .channel(channelName)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "orders",
          ...(filter ? { filter } : {}),
        },
        () => {
          router.refresh();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [router, customerId]);

  return null;
}
