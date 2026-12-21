"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Trash2, Loader2, AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import { deleteOrder } from "@/actions/orders";
import { Button } from "@/components/ui/button";

export function DeleteOrderButton({
  orderId,
  orderCode,
}: {
  orderId: string;
  orderCode: string;
}) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [isPending, startTransition] = useTransition();

  function handleDelete() {
    startTransition(async () => {
      const res = await deleteOrder(orderId);
      if (res.success) {
        toast.success(`Pesanan ${orderCode} berhasil dihapus.`);
        router.push("/dashboard");
        router.refresh();
      } else {
        toast.error(res.message ?? "Gagal menghapus pesanan.");
        setConfirming(false);
      }
    });
  }

  if (!confirming) {
    return (
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => setConfirming(true)}
        className="border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700"
      >
        <Trash2 className="h-3.5 w-3.5" />
        Hapus Pesanan
      </Button>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-2 rounded-lg border border-red-200 bg-red-50/70 px-3 py-2">
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-red-800">
        <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
        Hapus permanen {orderCode}?
      </span>
      <div className="flex items-center gap-1.5">
        <Button
          type="button"
          variant="destructive"
          size="sm"
          disabled={isPending}
          onClick={handleDelete}
          className="h-7 px-2.5 text-xs"
        >
          {isPending ? (
            <>
              <Loader2 className="h-3 w-3 animate-spin" />
              Menghapus...
            </>
          ) : (
            "Ya, Hapus"
          )}
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          disabled={isPending}
          onClick={() => setConfirming(false)}
          className="h-7 px-2.5 text-xs text-slate-700 hover:bg-white"
        >
          Batal
        </Button>
      </div>
    </div>
  );
}
