"use client";

import Link from "next/link";
import { useActionState, useEffect, useMemo, useState } from "react";
import { useFormStatus } from "react-dom";
import { toast } from "sonner";
import { CheckCircle2, Loader2 } from "lucide-react";
import { createCustomerOrder } from "@/actions/orders";
import { type ActionState } from "@/lib/action-state";
import { formatRupiah } from "@/lib/utils";
import type { Service } from "@/types/database";

function SendOrderButton({ disabled }: { disabled?: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending || disabled}
      className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#c8f7c5] px-6 py-3.5 text-center text-[17px] font-medium text-[#10231f] transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
    >
      {pending && <Loader2 className="h-4 w-4 animate-spin" />}
      {pending ? "Mengirim..." : "Kirim pesanan"}
    </button>
  );
}

export function CustomerChatOrder({
  services,
  customerName,
  defaultPhone = "",
}: {
  services: Service[];
  customerName: string;
  defaultPhone?: string;
}) {
  const [selectedServiceId, setSelectedServiceId] = useState<string>(
    services[0]?.id ?? ""
  );
  const [phone, setPhone] = useState(defaultPhone);
  const [notes, setNotes] = useState("");
  const [sentCode, setSentCode] = useState<string | null>(null);

  const [state, action] = useActionState<
    ActionState<{ id: string; order_code: string }>,
    FormData
  >(createCustomerOrder, { success: false });

  const selectedService = useMemo(
    () => services.find((s) => s.id === selectedServiceId) ?? services[0],
    [services, selectedServiceId]
  );

  useEffect(() => {
    if (!state.message) return;
    if (state.success && state.data) {
      toast.success(state.message);
      setSentCode(state.data.order_code);
    } else if (!state.success) {
      toast.error(state.message);
    }
  }, [state]);

  if (sentCode) {
    return (
      <div className="mx-auto flex w-full max-w-[680px] flex-col gap-5 rounded-[24px] bg-[#0f5f52] p-7 text-white sm:p-10">
        <div className="flex items-center gap-3">
          <CheckCircle2 className="h-8 w-8 text-[#c8f7c5]" />
          <h2 className="text-[26px] font-medium">Pesanan terkirim!</h2>
        </div>

        <div className="rounded-[20px] bg-white px-5 py-4 text-[18px] text-[#10231f]">
          Beres, {customerName}. Pesanan{" "}
          <strong className="font-mono text-[#0f5f52]">{sentCode}</strong> sudah
          masuk antrean timbang. Total biaya menyusul setelah ditimbang oleh
          kasir.
        </div>

        <div className="flex flex-wrap gap-3 pt-1">
          <Link
            href="/my-orders"
            className="inline-flex items-center justify-center rounded-full bg-[#c8f7c5] px-6 py-3 text-center text-[16px] font-medium text-[#10231f] hover:opacity-90"
          >
            Lihat pesanan saya
          </Link>
          <button
            type="button"
            onClick={() => {
              setSentCode(null);
              setNotes("");
            }}
            className="inline-flex cursor-pointer items-center justify-center rounded-full border-2 border-[#c8f7c5] px-6 py-3 text-center text-[16px] font-normal text-white hover:bg-white/10"
          >
            Pesan lagi
          </button>
        </div>
      </div>
    );
  }

  const canSend = Boolean(selectedService) && phone.trim().length >= 6;

  return (
    <form
      action={action}
      className="mx-auto flex w-full max-w-[760px] flex-col gap-4 rounded-[24px] bg-[#0f5f52] p-6 sm:p-9"
    >
      <input
        type="hidden"
        name="service_id"
        value={selectedService?.id ?? ""}
      />

      {/* Bot greeting (Figma 3:2 style) */}
      <div className="flex justify-start">
        <div className="max-w-[85%] rounded-[20px] bg-white px-5 py-3.5 text-[18px] text-[#10231f]">
          Halo {customerName}, ini viwash. Mau cuci apa hari ini?
        </div>
      </div>

      {/* Reply buttons for services — always show price */}
      <div className="flex flex-wrap justify-end gap-2">
        {services.map((service) => {
          const active = selectedService?.id === service.id;
          return (
            <button
              key={service.id}
              type="button"
              onClick={() => setSelectedServiceId(service.id)}
              className={`cursor-pointer rounded-full px-4 py-2 text-center text-[14px] transition-colors sm:px-5 sm:py-2.5 sm:text-[15px] ${
                active
                  ? "bg-[#c8f7c5] font-medium text-[#10231f]"
                  : "border-2 border-[#c8f7c5] bg-transparent text-white hover:bg-white/10"
              }`}
            >
              {service.name} · {formatRupiah(service.price)}/{service.unit}
            </button>
          );
        })}
      </div>

      {/* Selected service price info */}
      {selectedService && (
        <div className="flex justify-start">
          <div className="max-w-[85%] rounded-[20px] bg-white px-5 py-3.5 text-[17px] text-[#10231f]">
            Siap!{" "}
            <strong>
              {formatRupiah(selectedService.price)}/{selectedService.unit}
            </strong>
            . Total biaya menyusul setelah ditimbang oleh kasir. Boleh minta
            nomor HP dan catatan?
          </div>
        </div>
      )}

      {/* Customer phone & notes — white background so it doesn't look pre-filled */}
      <div className="flex flex-col items-end gap-2.5">
        <input
          name="customer_phone"
          type="tel"
          required
          aria-label="Nomor HP"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="Nomor HP (wajib, mis. 0812xxxxxxxx)"
          className="w-full max-w-[360px] rounded-[20px] border border-white/60 bg-white px-5 py-3 text-[16px] text-[#10231f] placeholder:text-[#4a625c]/75 focus:outline-none focus:ring-2 focus:ring-[#c8f7c5]"
        />
        <input
          name="notes"
          type="text"
          maxLength={300}
          aria-label="Catatan"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Catatan opsional (mis. pisahkan baju putih)"
          className="w-full max-w-[380px] rounded-[20px] border border-white/60 bg-white/95 px-5 py-3 text-[16px] text-[#10231f] placeholder:text-[#4a625c]/75 focus:outline-none focus:ring-2 focus:ring-[#c8f7c5]"
        />
      </div>

      {state.message && !state.success && (
        <p className="rounded-[12px] bg-red-50 px-4 py-2.5 text-sm text-red-700">
          {state.message}
        </p>
      )}

      <div className="flex flex-col items-end gap-1.5 pt-2">
        <SendOrderButton disabled={!canSend} />
        {!canSend && (
          <p className="text-right text-xs text-[#c8f7c5]">
            {!selectedService
              ? "Pilih layanan terlebih dahulu."
              : "Isi nomor HP minimal 6 digit untuk mengirim pesanan."}
          </p>
        )}
      </div>
    </form>
  );
}
