"use client";

import { useActionState, useEffect, useState } from "react";
import { useFormStatus } from "react-dom";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2, Pencil } from "lucide-react";
import { updateOrderDetails } from "@/actions/orders";
import { initialActionState } from "@/lib/action-state";
import { formatRupiah } from "@/lib/utils";
import type { Order, Service } from "@/types/database";

function SaveEditBtn() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full bg-[#BE185D] px-5 py-2.5 text-center text-sm font-medium text-white transition-colors hover:bg-[#9D174D] disabled:cursor-not-allowed disabled:opacity-60"
    >
      {pending && <Loader2 className="h-4 w-4 animate-spin" />}
      Simpan koreksi
    </button>
  );
}

export function EditOrderForm({
  order,
  services,
}: {
  order: Order;
  services: Service[];
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const boundAction = updateOrderDetails.bind(null, order.id);
  const [state, action] = useActionState(boundAction, initialActionState);

  useEffect(() => {
    if (!state.message) return;
    if (state.success) {
      toast.success(state.message);
      setOpen(false);
      router.refresh();
    } else {
      toast.error(state.message);
    }
  }, [state, router]);

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex w-fit cursor-pointer items-center justify-center gap-2 rounded-full bg-white px-4 py-2 text-center text-sm font-medium text-[#500724] transition-colors hover:bg-[#FBCFE8]"
      >
        <Pencil className="h-3.5 w-3.5" />
        Koreksi pesanan
      </button>
    );
  }

  return (
    <form
      action={action}
      className="flex w-full max-w-[700px] flex-col gap-4 rounded-[16px] bg-white p-5 sm:p-6"
    >
      <div className="flex items-center justify-between">
        <h2 className="text-[20px] font-medium text-[#500724]">
          Koreksi pesanan
        </h2>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="cursor-pointer rounded-full px-3 py-1 text-sm text-[#831843] hover:bg-[#FDF2F8]"
        >
          Batal
        </button>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="flex flex-col gap-1">
          <label htmlFor="edit_name" className="text-xs text-[#831843]">
            Nama pelanggan
          </label>
          <input
            id="edit_name"
            name="customer_name"
            type="text"
            required
            defaultValue={order.customer_name || order.customer?.full_name || ""}
            className="rounded-[12px] bg-[#FDF2F8] px-3.5 py-2.5 text-sm text-[#500724] focus:outline-none focus:ring-2 focus:ring-[#BE185D]"
          />
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="edit_phone" className="text-xs text-[#831843]">
            Nomor HP
          </label>
          <input
            id="edit_phone"
            name="customer_phone"
            type="tel"
            required
            defaultValue={order.customer_phone || order.customer?.phone || ""}
            className="rounded-[12px] bg-[#FDF2F8] px-3.5 py-2.5 text-sm text-[#500724] focus:outline-none focus:ring-2 focus:ring-[#BE185D]"
          />
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="edit_service" className="text-xs text-[#831843]">
            Layanan
          </label>
          <select
            id="edit_service"
            name="service_id"
            defaultValue={order.service_id}
            className="rounded-[12px] bg-[#FDF2F8] px-3.5 py-2.5 text-sm text-[#500724] focus:outline-none focus:ring-2 focus:ring-[#BE185D]"
          >
            {services.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} ({formatRupiah(s.price)}/{s.unit})
              </option>
            ))}
          </select>
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="edit_qty" className="text-xs text-[#831843]">
            Jumlah
          </label>
          <input
            id="edit_qty"
            name="weight_or_qty"
            type="number"
            step="0.5"
            min="0.5"
            max="500"
            required
            defaultValue={order.weight_or_qty ?? ""}
            className="rounded-[12px] bg-[#FDF2F8] px-3.5 py-2.5 text-sm text-[#500724] focus:outline-none focus:ring-2 focus:ring-[#BE185D]"
          />
        </div>
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="edit_notes" className="text-xs text-[#831843]">
          Catatan
        </label>
        <input
          id="edit_notes"
          name="notes"
          type="text"
          maxLength={300}
          defaultValue={order.notes ?? ""}
          className="rounded-[12px] bg-[#FDF2F8] px-3.5 py-2.5 text-sm text-[#500724] focus:outline-none focus:ring-2 focus:ring-[#BE185D]"
        />
      </div>

      {state.message && !state.success && (
        <p className="text-xs text-red-600">{state.message}</p>
      )}

      <div className="flex items-center gap-3">
        <SaveEditBtn />
      </div>
    </form>
  );
}
