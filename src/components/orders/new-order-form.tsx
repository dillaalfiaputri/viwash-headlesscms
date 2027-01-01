"use client";

import { useActionState, useEffect, useMemo, useRef, useState } from "react";
import { useFormStatus } from "react-dom";
import { toast } from "sonner";
import { createOrder, type CreatedOrderReceipt } from "@/actions/orders";
import { initialActionState, type ActionState } from "@/lib/action-state";
import { formatRupiah } from "@/lib/utils";
import type { Service, Tag } from "@/types/database";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

function SubmitBtn({ disabled }: { disabled?: boolean }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending || disabled} className="w-full sm:w-auto">
      {pending ? "Menyimpan..." : "Buat Pesanan"}
    </Button>
  );
}

export function NewOrderForm({
  services,
  tags,
}: {
  services: Service[];
  tags: Tag[];
}) {
  const formRef = useRef<HTMLFormElement>(null);
  const [selectedServiceId, setSelectedServiceId] = useState<string>(
    services[0]?.id ?? ""
  );
  const [qtyStr, setQtyStr] = useState<string>("2");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);

  const [state, action] = useActionState(
    createOrder,
    initialActionState as ActionState<CreatedOrderReceipt>
  );

  const selectedService = useMemo(
    () => services.find((s) => s.id === selectedServiceId) ?? services[0],
    [services, selectedServiceId]
  );

  const numericQty = useMemo(() => {
    const parsed = parseFloat(qtyStr);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  }, [qtyStr]);

  const estimatedTotal = useMemo(() => {
    if (!selectedService || numericQty <= 0) return 0;
    return Math.round(selectedService.price * numericQty);
  }, [selectedService, numericQty]);

  useEffect(() => {
    if (!state.message) return;
    if (state.success) {
      toast.success(state.message);
      formRef.current?.reset();
      setQtyStr("2");
      setSelectedTags([]);
    } else {
      toast.error(state.message);
    }
  }, [state]);

  function toggleTag(id: string) {
    setSelectedTags((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  return (
    <section className="rounded-lg border border-border bg-card p-5">
      <div className="mb-4">
        <h2 className="text-base font-semibold text-foreground">Pesanan Baru</h2>
        <p className="text-sm text-muted-foreground">
          Pilih layanan dan masukkan jumlah cucian.
        </p>
      </div>

      <form ref={formRef} action={action} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-12">
          <div className="space-y-1.5 sm:col-span-5">
            <Label htmlFor="service_id">Layanan</Label>
            <select
              id="service_id"
              name="service_id"
              required
              value={selectedService?.id ?? ""}
              onChange={(e) => setSelectedServiceId(e.target.value)}
              className="flex h-10 w-full rounded-md border border-border bg-card px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {services.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({formatRupiah(s.price)}/{s.unit}, {s.duration_hours} jam)
                </option>
              ))}
            </select>
            {state.fieldErrors?.service_id && (
              <p className="text-xs text-destructive">
                {state.fieldErrors.service_id[0]}
              </p>
            )}
          </div>

          <div className="space-y-1.5 sm:col-span-3">
            <Label htmlFor="weight_or_qty">
              Jumlah ({selectedService?.unit ?? "kg"})
            </Label>
            <Input
              id="weight_or_qty"
              name="weight_or_qty"
              type="number"
              step={selectedService?.unit === "pcs" ? "1" : "0.5"}
              min={selectedService?.unit === "pcs" ? "1" : "0.5"}
              max="500"
              value={qtyStr}
              onChange={(e) => setQtyStr(e.target.value)}
              placeholder="Contoh: 3"
              required
            />
            {state.fieldErrors?.weight_or_qty && (
              <p className="text-xs text-destructive">
                {state.fieldErrors.weight_or_qty[0]}
              </p>
            )}
          </div>

          <div className="space-y-1.5 sm:col-span-4">
            <Label htmlFor="notes">Catatan (opsional)</Label>
            <Input
              id="notes"
              name="notes"
              type="text"
              maxLength={300}
              placeholder="Pisahkan baju putih"
            />
            {state.fieldErrors?.notes && (
              <p className="text-xs text-destructive">
                {state.fieldErrors.notes[0]}
              </p>
            )}
          </div>
        </div>

        {tags.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className="text-xs text-muted-foreground">Label:</span>
            {tags.map((tag) => {
              const checked = selectedTags.includes(tag.id);
              return (
                <label
                  key={tag.id}
                  className="inline-flex items-center gap-1.5 rounded-md border border-border px-2.5 py-1 text-xs text-foreground cursor-pointer select-none hover:bg-muted/50"
                >
                  <input
                    type="checkbox"
                    name="tag_ids"
                    value={tag.id}
                    checked={checked}
                    onChange={() => toggleTag(tag.id)}
                    className="accent-primary"
                  />
                  {tag.name}
                </label>
              );
            })}
          </div>
        )}

        <div className="flex flex-col gap-3 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="text-sm">
            <span className="text-muted-foreground">Estimasi total: </span>
            <span className="font-semibold text-foreground">
              {formatRupiah(estimatedTotal)}
            </span>
          </div>
          <SubmitBtn disabled={services.length === 0 || numericQty <= 0} />
        </div>
      </form>
    </section>
  );
}
