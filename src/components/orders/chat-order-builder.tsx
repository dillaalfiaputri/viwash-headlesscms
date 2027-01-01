"use client";

import Link from "next/link";
import { useActionState, useEffect, useMemo, useState } from "react";
import { useFormStatus } from "react-dom";
import { toast } from "sonner";
import { CheckCircle2, Copy, Loader2, Minus, Plus } from "lucide-react";
import {
  createOrder,
  type CreatedOrderReceipt,
} from "@/actions/orders";
import { type ActionState } from "@/lib/action-state";
import { formatDateTime, formatRupiah } from "@/lib/utils";
import type { Service, ServiceUnit, Tag } from "@/types/database";

function SaveOrderButton({
  disabled,
  label,
}: {
  disabled?: boolean;
  label: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending || disabled}
      className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#BE185D] px-6 py-3.5 text-center text-[16px] font-medium text-white transition-colors hover:bg-[#9D174D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BE185D] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-[#FBCFE8] disabled:text-[#831843]"
    >
      {pending && <Loader2 className="h-4 w-4 animate-spin" />}
      {pending ? "Menyimpan..." : label}
    </button>
  );
}

export function ChatOrderBuilder({
  services,
  tags,
  defaultCustomerName = "",
}: {
  services: Service[];
  tags: Tag[];
  defaultCustomerName?: string;
}) {
  const hasKg = services.some((s) => s.unit === "kg");
  const hasPcs = services.some((s) => s.unit === "pcs");

  const [customerName, setCustomerName] = useState(defaultCustomerName);
  const [customerPhone, setCustomerPhone] = useState("");
  const [selectedUnit, setSelectedUnit] = useState<ServiceUnit>(
    hasKg ? "kg" : "pcs"
  );
  const filteredServices = useMemo(
    () => services.filter((s) => s.unit === selectedUnit),
    [services, selectedUnit]
  );

  const [selectedServiceId, setSelectedServiceId] = useState<string>(
    () =>
      services.find((s) => s.unit === (hasKg ? "kg" : "pcs"))?.id ??
      services[0]?.id ??
      ""
  );
  // Start empty so cashier does not accidentally save a default quantity
  const [qtyStr, setQtyStr] = useState<string>("");
  const [notes, setNotes] = useState<string>("");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [receipt, setReceipt] = useState<CreatedOrderReceipt | null>(null);

  const [state, action] = useActionState<
    ActionState<CreatedOrderReceipt>,
    FormData
  >(createOrder, { success: false });

  const selectedService = useMemo(
    () =>
      filteredServices.find((s) => s.id === selectedServiceId) ??
      filteredServices[0] ??
      services[0],
    [filteredServices, selectedServiceId, services]
  );

  const numericQty = useMemo(() => {
    const parsed = parseFloat(qtyStr);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  }, [qtyStr]);

  const estimatedTotal = useMemo(() => {
    if (!selectedService || numericQty <= 0) return 0;
    return Math.round(selectedService.price * numericQty);
  }, [selectedService, numericQty]);

  const estimatedDueDate = useMemo(() => {
    if (!selectedService) return null;
    const due = new Date(
      Date.now() + selectedService.duration_hours * 60 * 60 * 1000
    );
    return formatDateTime(due.toISOString());
  }, [selectedService]);

  useEffect(() => {
    if (!state.message) return;
    if (state.success && state.data) {
      toast.success(state.message);
      setReceipt(state.data);
    } else if (!state.success) {
      toast.error(state.message);
    }
  }, [state]);

  function handleUnitChange(unit: ServiceUnit) {
    setSelectedUnit(unit);
    const first = services.find((s) => s.unit === unit);
    if (first) setSelectedServiceId(first.id);
    setQtyStr("");
  }

  function adjustQty(delta: number) {
    const step = selectedService?.unit === "pcs" ? 1 : 0.5;
    const current = parseFloat(qtyStr);
    const base = Number.isFinite(current) && current > 0 ? current : 0;
    const next = Math.max(0, Math.round((base + delta * step) * 10) / 10);
    setQtyStr(next > 0 ? String(next) : "");
  }

  function toggleTag(id: string) {
    setSelectedTags((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  function handleCreateAnother() {
    setReceipt(null);
    setCustomerName("");
    setCustomerPhone("");
    setNotes("");
    setSelectedTags([]);
    setQtyStr("");
  }

  const unitLabel = selectedService?.unit === "pcs" ? "pcs" : "kg";
  const stepValue = unitLabel === "pcs" ? "1" : "0.5";

  const trimmedName = customerName.trim();
  const trimmedPhone = customerPhone.trim();
  const hasName = trimmedName.length > 0;
  const hasPhone = trimmedPhone.length >= 6;
  const hasQty = numericQty > 0;

  let submitLabel = "Simpan pesanan";
  if (!selectedService) submitLabel = "Pilih layanan dulu";
  else if (!hasName) submitLabel = "Isi nama pelanggan";
  else if (!hasPhone) submitLabel = "Isi nomor HP";
  else if (!hasQty) submitLabel = "Masukkan jumlah cucian";

  const canSave = Boolean(selectedService) && hasName && hasPhone && hasQty;

  function handleCopyReceipt() {
    if (!receipt) return;
    const text = [
      `Bon Cucian viwash`,
      `No: ${receipt.order_code}`,
      `Pelanggan: ${receipt.customer_name} (${receipt.customer_phone})`,
      `Layanan: ${receipt.service_name} (${receipt.weight_or_qty} ${receipt.unit})`,
      `Total: ${formatRupiah(receipt.total_price)}`,
      `Perkiraan selesai: ${formatDateTime(receipt.due_at)}`,
    ].join("\n");
    navigator.clipboard.writeText(text).then(
      () => toast.success("Bon disalin ke clipboard."),
      () => toast.error("Gagal menyalin bon.")
    );
  }

  // Bon view after save
  if (receipt) {
    return (
      <section className="mx-auto flex w-full max-w-[540px] flex-col gap-5 rounded-[24px] bg-white p-6 sm:p-9">
        <div className="flex items-center gap-3 text-[#BE185D]">
          <CheckCircle2 className="h-8 w-8 shrink-0" />
          <div>
            <h2 className="text-[24px] font-medium leading-tight text-[#500724]">
              Pesanan tersimpan
            </h2>
            <p className="text-sm text-[#831843]">Bon cucian siap dicatat.</p>
          </div>
        </div>

        <div className="flex flex-col gap-3 rounded-[16px] bg-[#FDF2F8] p-5">
          <div className="flex items-center justify-between gap-3">
            <span className="text-sm text-[#831843]">Nomor pesanan</span>
            <span className="font-mono text-base font-medium text-[#500724]">
              {receipt.order_code}
            </span>
          </div>
          <div className="flex items-center justify-between gap-3">
            <span className="text-sm text-[#831843]">Pelanggan</span>
            <span className="text-base font-medium text-[#500724]">
              {receipt.customer_name}
            </span>
          </div>
          <div className="flex items-center justify-between gap-3">
            <span className="text-sm text-[#831843]">Nomor HP</span>
            <span className="text-base text-[#500724]">
              {receipt.customer_phone}
            </span>
          </div>
          <div className="flex items-center justify-between gap-3">
            <span className="text-sm text-[#831843]">Layanan</span>
            <span className="text-right text-base text-[#500724]">
              {receipt.service_name} ({receipt.weight_or_qty} {receipt.unit})
            </span>
          </div>
          <div className="flex items-center justify-between gap-3">
            <span className="text-sm text-[#831843]">Perkiraan selesai</span>
            <span className="text-right text-sm font-medium text-[#500724]">
              {formatDateTime(receipt.due_at)}
            </span>
          </div>
          <div className="mt-1 flex items-baseline justify-between gap-3 border-t border-[#FBCFE8] pt-3">
            <span className="text-base font-medium text-[#500724]">
              Total biaya
            </span>
            <span className="text-[32px] font-medium text-[#BE185D]">
              {formatRupiah(receipt.total_price)}
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            onClick={handleCopyReceipt}
            className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-full border border-[#FBCFE8] bg-[#FDF2F8] px-5 py-3.5 text-center text-[15px] font-medium text-[#500724] transition-colors hover:bg-[#FCE7F3] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BE185D] focus-visible:ring-offset-2"
          >
            <Copy className="h-4 w-4" />
            Salin bon
          </button>
          <Link
            href="/dashboard"
            className="inline-flex flex-1 items-center justify-center rounded-full bg-[#BE185D] px-5 py-3.5 text-center text-[15px] font-medium text-white transition-colors hover:bg-[#9D174D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BE185D] focus-visible:ring-offset-2"
          >
            Ke papan
          </Link>
          <button
            type="button"
            onClick={handleCreateAnother}
            className="inline-flex flex-1 cursor-pointer items-center justify-center rounded-full bg-[#FCE7F3] px-5 py-3.5 text-center text-[15px] font-medium text-[#500724] transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BE185D] focus-visible:ring-offset-2"
          >
            Buat lagi
          </button>
        </div>
      </section>
    );
  }

  return (
    <form
      action={action}
      className="grid w-full grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start"
    >
      <input
        type="hidden"
        name="service_id"
        value={selectedService?.id ?? ""}
      />
      {selectedTags.map((id) => (
        <input key={id} type="hidden" name="tag_ids" value={id} />
      ))}

      {/* Left: Single white card with 3 clear sections */}
      <div className="flex flex-col gap-7 rounded-[16px] bg-white p-5 sm:p-7 lg:col-span-8">
        {/* Bagian 1: Pelanggan */}
        <section className="flex flex-col gap-4">
          <h2 className="text-[20px] font-medium text-[#500724]">Pelanggan</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="customer_name"
                className="text-sm font-medium text-[#500724]"
              >
                Nama pelanggan
              </label>
              <input
                id="customer_name"
                name="customer_name"
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Contoh: Rina"
                className="w-full rounded-[12px] border border-[#FBCFE8] bg-white px-4 py-3 text-[16px] text-[#500724] placeholder:text-[#831843]/70 transition-colors focus:border-[#BE185D] focus:outline-none focus:ring-2 focus:ring-[#BE185D]/15"
              />
              {state.fieldErrors?.customer_name && (
                <p className="text-xs text-red-700">
                  {state.fieldErrors.customer_name[0]}
                </p>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="customer_phone"
                className="text-sm font-medium text-[#500724]"
              >
                Nomor HP
              </label>
              <input
                id="customer_phone"
                name="customer_phone"
                type="tel"
                required
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="0812xxxxxxxx"
                className="w-full rounded-[12px] border border-[#FBCFE8] bg-white px-4 py-3 text-[16px] text-[#500724] placeholder:text-[#831843]/70 transition-colors focus:border-[#BE185D] focus:outline-none focus:ring-2 focus:ring-[#BE185D]/15"
              />
              {state.fieldErrors?.customer_phone && (
                <p className="text-xs text-red-700">
                  {state.fieldErrors.customer_phone[0]}
                </p>
              )}
            </div>
          </div>
        </section>

        <hr className="border-[#FDF2F8]" />

        {/* Bagian 2: Layanan */}
        <section className="flex flex-col gap-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="text-[20px] font-medium text-[#500724]">Layanan</h2>

            {/* Segmented two-option toggle */}
            <div
              role="group"
              aria-label="Jenis layanan"
              className="inline-flex w-fit rounded-full border border-[#FBCFE8] bg-[#FDF2F8] p-1"
            >
              {hasKg && (
                <button
                  type="button"
                  onClick={() => handleUnitChange("kg")}
                  className={`cursor-pointer rounded-full px-5 py-1.5 text-center text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BE185D] ${
                    selectedUnit === "kg"
                      ? "bg-[#FCE7F3] text-[#500724]"
                      : "text-[#831843] hover:text-[#500724]"
                  }`}
                >
                  Kiloan
                </button>
              )}
              {hasPcs && (
                <button
                  type="button"
                  onClick={() => handleUnitChange("pcs")}
                  className={`cursor-pointer rounded-full px-5 py-1.5 text-center text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BE185D] ${
                    selectedUnit === "pcs"
                      ? "bg-[#FCE7F3] text-[#500724]"
                      : "text-[#831843] hover:text-[#500724]"
                  }`}
                >
                  Satuan
                </button>
              )}
            </div>
          </div>

          {/* Service cards instead of dropdown */}
          {filteredServices.length > 0 ? (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {filteredServices.map((service) => {
                const active = selectedService?.id === service.id;
                return (
                  <button
                    key={service.id}
                    type="button"
                    onClick={() => setSelectedServiceId(service.id)}
                    aria-pressed={active}
                    className={`flex cursor-pointer flex-col gap-1 rounded-[12px] border p-4 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BE185D] ${
                      active
                        ? "border-[#BE185D] bg-[#FCE7F3]"
                        : "border-[#FBCFE8] bg-white hover:border-[#BE185D]/50"
                    }`}
                  >
                    <span className="text-[16px] font-medium text-[#500724]">
                      {service.name}
                    </span>
                    <span className="text-sm text-[#BE185D]">
                      {formatRupiah(service.price)} / {service.unit}
                    </span>
                    <span className="text-xs text-[#831843]">
                      Estimasi pengerjaan {service.duration_hours} jam
                    </span>
                  </button>
                );
              })}
            </div>
          ) : (
            <p className="rounded-[12px] border border-dashed border-[#FBCFE8] p-4 text-sm text-[#831843]">
              Belum ada layanan aktif untuk kategori ini.
            </p>
          )}

          {/* Quantity with minus / plus buttons and manual input */}
          <div className="flex flex-col gap-1.5 pt-1">
            <label
              htmlFor="weight_or_qty"
              className="text-sm font-medium text-[#500724]"
            >
              Jumlah ({unitLabel})
            </label>
            <div className="flex w-fit items-center gap-2">
              <button
                type="button"
                onClick={() => adjustQty(-1)}
                aria-label="Kurangi jumlah"
                className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-[12px] border border-[#FBCFE8] bg-white text-[#500724] transition-colors hover:bg-[#FDF2F8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BE185D]"
              >
                <Minus className="h-4 w-4" />
              </button>
              <input
                id="weight_or_qty"
                name="weight_or_qty"
                type="number"
                step={stepValue}
                min={stepValue}
                max="500"
                value={qtyStr}
                onChange={(e) => setQtyStr(e.target.value)}
                placeholder="0"
                required
                className="h-11 w-28 rounded-[12px] border border-[#FBCFE8] bg-white px-3 text-center text-[17px] font-medium text-[#500724] placeholder:text-[#831843]/50 transition-colors focus:border-[#BE185D] focus:outline-none focus:ring-2 focus:ring-[#BE185D]/15"
              />
              <button
                type="button"
                onClick={() => adjustQty(1)}
                aria-label="Tambah jumlah"
                className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-[12px] border border-[#FBCFE8] bg-white text-[#500724] transition-colors hover:bg-[#FDF2F8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BE185D]"
              >
                <Plus className="h-4 w-4" />
              </button>
              <span className="pl-1 text-sm text-[#831843]">{unitLabel}</span>
            </div>
            {state.fieldErrors?.weight_or_qty && (
              <p className="text-xs text-red-700">
                {state.fieldErrors.weight_or_qty[0]}
              </p>
            )}
          </div>
        </section>

        <hr className="border-[#FDF2F8]" />

        {/* Bagian 3: Catatan */}
        <section className="flex flex-col gap-3">
          <h2 className="text-[20px] font-medium text-[#500724]">Catatan</h2>
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="notes"
              className="text-sm font-medium text-[#500724]"
            >
              Catatan tambahan (opsional)
            </label>
            <input
              id="notes"
              name="notes"
              type="text"
              maxLength={300}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Contoh: pisahkan baju putih, jangan gunakan pemutih"
              className="w-full rounded-[12px] border border-[#FBCFE8] bg-white px-4 py-3 text-[16px] text-[#500724] placeholder:text-[#831843]/70 transition-colors focus:border-[#BE185D] focus:outline-none focus:ring-2 focus:ring-[#BE185D]/15"
            />
          </div>

          {tags.length > 0 && (
            <div className="flex flex-col gap-2 pt-1">
              <p className="text-sm font-medium text-[#500724]">
                Tambahkan ke catatan
              </p>
              <div className="flex flex-wrap gap-2">
                {tags.map((tag) => {
                  const checked = selectedTags.includes(tag.id);
                  return (
                    <button
                      key={tag.id}
                      type="button"
                      onClick={() => toggleTag(tag.id)}
                      aria-pressed={checked}
                      className={`cursor-pointer rounded-full border px-4 py-1.5 text-center text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BE185D] ${
                        checked
                          ? "border-[#BE185D] bg-[#FCE7F3] font-medium text-[#500724]"
                          : "border-[#FBCFE8] bg-white text-[#831843] hover:border-[#BE185D]/40 hover:text-[#500724]"
                      }`}
                    >
                      {tag.name}
                    </button>
                  );
                })}
              </div>
              <p className="text-xs text-[#831843]">
                Label hanya sebagai penanda pesanan (tidak mengubah harga atau
                waktu selesai).
              </p>
            </div>
          )}
        </section>

        {state.message && !state.success && (
          <p className="rounded-[12px] border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {state.message}
          </p>
        )}
      </div>

      {/* Right: Sticky Estimasi biaya panel with Save button */}
      <aside className="flex flex-col gap-4 rounded-[16px] bg-white p-6 lg:sticky lg:top-8 lg:col-span-4">
        <h2 className="text-[22px] font-medium text-[#500724]">
          Estimasi biaya
        </h2>

        <div className="flex flex-col gap-2 text-sm text-[#831843]">
          <div className="flex items-center justify-between gap-2">
            <span>Pelanggan</span>
            <span className="truncate font-medium text-[#500724]">
              {trimmedName || "Belum diisi"}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span>Layanan</span>
            <span className="truncate font-medium text-[#500724]">
              {selectedService?.name ?? "Belum dipilih"}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span>Rincian</span>
            <span className="font-medium text-[#500724]">
              {hasQty ? `${numericQty} ${unitLabel}` : "0"} ×{" "}
              {formatRupiah(selectedService?.price ?? 0)}
            </span>
          </div>
          {estimatedDueDate && (
            <div className="flex items-start justify-between gap-2">
              <span>Perkiraan selesai</span>
              <span className="text-right font-medium text-[#500724]">
                {estimatedDueDate}
              </span>
            </div>
          )}
        </div>

        <div className="border-t border-[#FDF2F8] pt-4">
          <p className="text-xs text-[#831843]">Total estimasi</p>
          <p className="mt-1 text-[38px] font-medium leading-tight text-[#BE185D]">
            {formatRupiah(estimatedTotal)}
          </p>
        </div>

        <SaveOrderButton disabled={!canSave} label={submitLabel} />
      </aside>
    </form>
  );
}
