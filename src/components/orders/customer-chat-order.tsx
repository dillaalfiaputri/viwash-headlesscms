"use client";

import Link from "next/link";
import { useActionState, useEffect, useMemo, useState } from "react";
import { useFormStatus } from "react-dom";
import { toast } from "sonner";
import { CheckCircle2, Loader2, Send } from "lucide-react";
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
      className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#FCE7F3] px-6 py-3.5 text-center text-[16px] font-medium text-[#500724] transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-45 sm:w-auto"
    >
      {pending ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : (
        <Send className="h-4 w-4" />
      )}
      {pending ? "Mengirim..." : "Kirim"}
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
      <div className="mx-auto flex h-full w-full max-w-[720px] flex-col justify-center gap-4 px-5 pb-20 pt-6 text-white md:pb-8">
        <div className="flex justify-start">
          <div className="flex items-start gap-2.5 rounded-[20px] rounded-bl-[6px] bg-white px-5 py-4 text-[17px] text-[#500724]">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#BE185D]" />
            <span>
              Beres, {customerName}. Pesanan{" "}
              <strong className="font-mono text-[#BE185D]">{sentCode}</strong>{" "}
              sudah masuk. Total menyusul setelah ditimbang.
            </span>
          </div>
        </div>

        <div className="flex flex-wrap justify-end gap-2.5 pt-2">
          <Link
            href="/my-orders"
            className="inline-flex items-center justify-center rounded-full bg-[#FCE7F3] px-6 py-3 text-center text-[15px] font-medium text-[#500724] hover:opacity-90"
          >
            Lihat pesanan
          </Link>
          <button
            type="button"
            onClick={() => {
              setSentCode(null);
              setNotes("");
            }}
            className="inline-flex cursor-pointer items-center justify-center rounded-full border-2 border-[#FCE7F3] px-6 py-3 text-center text-[15px] text-white hover:bg-white/10"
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
      className="mx-auto flex h-full w-full max-w-[760px] flex-col overflow-hidden px-4 pb-20 pt-4 sm:px-6 md:justify-center md:pb-8"
    >
      <input
        type="hidden"
        name="service_id"
        value={selectedService?.id ?? ""}
      />

      {/* Scrollable chat area */}
      <div className="flex flex-1 flex-col gap-3 overflow-y-auto pb-3 md:flex-none md:overflow-visible">
        {/* Bot greeting */}
        <div className="flex justify-start">
          <div className="max-w-[85%] rounded-[20px] rounded-bl-[6px] bg-white px-4 py-3 text-[16px] text-[#500724] sm:px-5 sm:py-3.5 sm:text-[18px]">
            Halo {customerName}, mau cuci apa hari ini?
          </div>
        </div>

        {/* Service reply chips */}
        <div className="flex flex-wrap justify-end gap-2">
          {services.map((service) => {
            const active = selectedService?.id === service.id;
            return (
              <button
                key={service.id}
                type="button"
                onClick={() => setSelectedServiceId(service.id)}
                className={`cursor-pointer rounded-full px-3.5 py-2 text-center text-[13px] transition-colors sm:px-5 sm:py-2.5 sm:text-[15px] ${
                  active
                    ? "bg-[#FCE7F3] font-medium text-[#500724]"
                    : "border-2 border-[#FCE7F3] bg-transparent text-white hover:bg-white/10"
                }`}
              >
                {service.name} · {formatRupiah(service.price)}/{service.unit}
              </button>
            );
          })}
        </div>

        {/* Bot reply with price */}
        {selectedService && (
          <div className="flex justify-start">
            <div className="max-w-[85%] rounded-[20px] rounded-bl-[6px] bg-white px-4 py-3 text-[15px] text-[#500724] sm:px-5 sm:py-3.5 sm:text-[17px]">
              Siap,{" "}
              <strong>
                {formatRupiah(selectedService.price)}/{selectedService.unit}
              </strong>
              . Total menyusul setelah ditimbang. Nomor HP &amp; catatannya?
            </div>
          </div>
        )}

        {/* User input bubbles */}
        <div className="flex flex-col items-end gap-2">
          <input
            name="customer_phone"
            type="tel"
            required
            aria-label="Nomor HP"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Nomor HP"
            className="w-full max-w-[320px] rounded-[20px] rounded-br-[6px] bg-white px-4 py-2.5 text-[15px] text-[#500724] placeholder:text-[#831843]/70 focus:outline-none focus:ring-2 focus:ring-[#FCE7F3] sm:px-5 sm:py-3 sm:text-[16px]"
          />
          <input
            name="notes"
            type="text"
            maxLength={300}
            aria-label="Catatan"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Catatan (opsional)"
            className="w-full max-w-[360px] rounded-[20px] rounded-br-[6px] bg-white/95 px-4 py-2.5 text-[15px] text-[#500724] placeholder:text-[#831843]/70 focus:outline-none focus:ring-2 focus:ring-[#FCE7F3] sm:px-5 sm:py-3 sm:text-[16px]"
          />
        </div>

        {state.message && !state.success && (
          <p className="rounded-[12px] bg-red-50 px-4 py-2.5 text-sm text-red-700">
            {state.message}
          </p>
        )}
      </div>

      {/* Pinned send button at bottom of chat */}
      <div className="shrink-0 pt-2 sm:flex sm:justify-end">
        <SendOrderButton disabled={!canSend} />
      </div>
    </form>
  );
}
