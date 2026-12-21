"use client";

import { useActionState, useEffect, useMemo, useRef, useState } from "react";
import { useFormStatus } from "react-dom";
import {
  Loader2,
  Plus,
  Sparkles,
  Clock,
  Tag as TagIcon,
  Scale,
  Calculator,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { toast } from "sonner";
import { createOrder } from "@/actions/orders";
import { initialActionState, type ActionState } from "@/lib/action-state";
import { formatRupiah } from "@/lib/utils";
import type { Service, Tag } from "@/types/database";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";

function SubmitBtn({ disabled }: { disabled?: boolean }) {
  const { pending } = useFormStatus();
  return (
    <Button
      type="submit"
      size="lg"
      disabled={pending || disabled}
      className="w-full sm:w-auto shadow-sm"
    >
      {pending ? (
        <>
          <Loader2 className="h-4 w-4 animate-spin" />
          Menyimpan Pesanan...
        </>
      ) : (
        <>
          <Plus className="h-4 w-4" />
          Buat Pesanan Baru
        </>
      )}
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
  const [isOpen, setIsOpen] = useState<boolean>(true);

  const [state, action] = useActionState(
    createOrder,
    initialActionState as ActionState<{ id: string; order_code: string }>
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
    <Card className="overflow-hidden border-border/80 shadow-xs">
      <CardHeader className="flex flex-row items-center justify-between gap-4 border-b border-border/60 bg-gradient-to-r from-primary/5 via-card to-card py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <CardTitle className="text-base">Buat Pesanan Laundry</CardTitle>
            <CardDescription className="text-xs sm:text-sm">
              Pilih paket layanan &amp; masukkan estimasi berat/jumlah untuk melihat kalkulasi biaya.
            </CardDescription>
          </div>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => setIsOpen((v) => !v)}
          className="shrink-0 text-xs text-muted-foreground"
        >
          {isOpen ? (
            <>
              Sembunyikan <ChevronUp className="h-4 w-4" />
            </>
          ) : (
            <>
              Buka Form <ChevronDown className="h-4 w-4" />
            </>
          )}
        </Button>
      </CardHeader>

      {isOpen && (
        <CardContent className="pt-5">
          <form ref={formRef} action={action} className="space-y-5">
            {/* Pilihan Layanan berbentuk Interactive Cards */}
            <div className="space-y-2">
              <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                1. Pilih Paket Layanan
              </Label>
              <input
                type="hidden"
                name="service_id"
                value={selectedService?.id ?? ""}
              />
              {services.length > 0 ? (
                <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                  {services.map((s) => {
                    const active = selectedService?.id === s.id;
                    return (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => setSelectedServiceId(s.id)}
                        className={cn(
                          "group flex flex-col justify-between rounded-xl border p-3.5 text-left transition-all cursor-pointer",
                          active
                            ? "border-primary bg-primary/5 shadow-xs ring-1 ring-primary/25"
                            : "border-border bg-card hover:border-primary/40 hover:bg-muted/30"
                        )}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span
                            className={cn(
                              "text-sm font-semibold",
                              active ? "text-primary" : "text-foreground"
                            )}
                          >
                            {s.name}
                          </span>
                          <span className="inline-flex shrink-0 items-center gap-1 rounded-md bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
                            <Clock className="h-3 w-3" />
                            {s.duration_hours}j
                          </span>
                        </div>
                        {s.description && (
                          <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                            {s.description}
                          </p>
                        )}
                        <p className="mt-2.5 text-sm font-bold text-foreground">
                          {formatRupiah(s.price)}
                          <span className="text-xs font-normal text-muted-foreground">
                            {" "}
                            / {s.unit}
                          </span>
                        </p>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <p className="rounded-lg border border-dashed border-border p-4 text-xs text-muted-foreground">
                  Belum ada layanan laundry aktif di katalog.
                </p>
              )}
              {state.fieldErrors?.service_id && (
                <p className="text-xs text-destructive">
                  {state.fieldErrors.service_id[0]}
                </p>
              )}
            </div>

            {/* Input Berat/Jumlah & Catatan */}
            <div className="grid gap-4 sm:grid-cols-12">
              <div className="space-y-1.5 sm:col-span-4">
                <Label htmlFor="weight_or_qty" className="flex items-center gap-1.5">
                  <Scale className="h-3.5 w-3.5 text-muted-foreground" />
                  Berat / Jumlah ({selectedService?.unit ?? "kg"})
                </Label>
                <div className="relative">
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
                    className="pr-12 font-medium"
                    required
                  />
                  <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium text-muted-foreground uppercase">
                    {selectedService?.unit ?? "kg"}
                  </span>
                </div>
                {state.fieldErrors?.weight_or_qty && (
                  <p className="text-xs text-destructive">
                    {state.fieldErrors.weight_or_qty[0]}
                  </p>
                )}
              </div>

              <div className="space-y-1.5 sm:col-span-8">
                <Label htmlFor="notes">Instruksi / Catatan Khusus (Opsional)</Label>
                <Input
                  id="notes"
                  name="notes"
                  type="text"
                  maxLength={300}
                  placeholder="Contoh: Pisahkan pakaian putih, jangan gunakan pelembut berlebih..."
                />
                {state.fieldErrors?.notes && (
                  <p className="text-xs text-destructive">
                    {state.fieldErrors.notes[0]}
                  </p>
                )}
              </div>
            </div>

            {/* Pilihan Label / Tag Interaktif */}
            {tags.length > 0 && (
              <div className="space-y-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                  <TagIcon className="h-3.5 w-3.5" />
                  Label Penanganan Tambahan:
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  {tags.map((tag) => {
                    const checked = selectedTags.includes(tag.id);
                    return (
                      <label
                        key={tag.id}
                        className={cn(
                          "inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium transition-all cursor-pointer select-none",
                          checked
                            ? "border-primary bg-primary/10 text-primary shadow-2xs"
                            : "border-border bg-muted/30 text-muted-foreground hover:bg-muted/70 hover:text-foreground"
                        )}
                      >
                        <input
                          type="checkbox"
                          name="tag_ids"
                          value={tag.id}
                          checked={checked}
                          onChange={() => toggleTag(tag.id)}
                          className="sr-only"
                        />
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{ backgroundColor: tag.color || "#0ea5e9" }}
                        />
                        {tag.name}
                      </label>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Live Price Preview Bar & Submit */}
            <div className="flex flex-col justify-between gap-4 rounded-xl border border-border/80 bg-muted/35 p-4 sm:flex-row sm:items-center">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-card text-primary shadow-2xs border border-border/60">
                  <Calculator className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">
                    Estimasi Total Biaya{" "}
                    {selectedService
                      ? `(${numericQty || 0} ${selectedService.unit} × ${formatRupiah(selectedService.price)})`
                      : ""}
                  </p>
                  <p className="text-lg font-bold tracking-tight text-foreground">
                    {formatRupiah(estimatedTotal)}
                  </p>
                </div>
              </div>

              <SubmitBtn disabled={services.length === 0 || numericQty <= 0} />
            </div>
          </form>
        </CardContent>
      )}
    </Card>
  );
}
