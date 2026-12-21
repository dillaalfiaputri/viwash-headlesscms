"use client";

import { useActionState, useEffect, useRef } from "react";
import { useFormStatus } from "react-dom";
import { Loader2, Plus } from "lucide-react";
import { toast } from "sonner";
import { createOrder } from "@/actions/orders";
import { initialActionState, type ActionState } from "@/lib/action-state";
import { formatRupiah } from "@/lib/utils";
import type { Service, Tag } from "@/types/database";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

function SubmitBtn() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending}>
      {pending ? (
        <>
          <Loader2 className="h-4 w-4 animate-spin" />
          Menyimpan...
        </>
      ) : (
        <>
          <Plus className="h-4 w-4" />
          Buat Pesanan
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
  const [state, action] = useActionState(
    createOrder,
    initialActionState as ActionState<{ id: string; order_code: string }>
  );

  useEffect(() => {
    if (!state.message) return;
    if (state.success) {
      toast.success(state.message);
      formRef.current?.reset();
    } else {
      toast.error(state.message);
    }
  }, [state]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Pesanan Baru</CardTitle>
        <CardDescription>
          Pilih layanan laundry dan masukkan berat/jumlah. Harga dihitung
          otomatis di server.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form ref={formRef} action={action} className="grid gap-4 sm:grid-cols-4">
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="service_id">Layanan</Label>
            <select
              id="service_id"
              name="service_id"
              required
              defaultValue={services[0]?.id ?? ""}
              className="flex h-10 w-full rounded-lg border border-border bg-card px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {services.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} — {formatRupiah(s.price)}/{s.unit}
                </option>
              ))}
            </select>
            {state.fieldErrors?.service_id && (
              <p className="text-xs text-destructive">
                {state.fieldErrors.service_id[0]}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="weight_or_qty">Berat / Jumlah</Label>
            <Input
              id="weight_or_qty"
              name="weight_or_qty"
              type="number"
              step="0.5"
              min="0.5"
              placeholder="Contoh: 3"
              required
            />
            {state.fieldErrors?.weight_or_qty && (
              <p className="text-xs text-destructive">
                {state.fieldErrors.weight_or_qty[0]}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="notes">Catatan (opsional)</Label>
            <Input
              id="notes"
              name="notes"
              type="text"
              placeholder="Pisahkan baju putih..."
            />
          </div>

          {tags.length > 0 && (
            <div className="flex flex-wrap items-center gap-3 sm:col-span-3">
              <span className="text-xs font-medium text-muted-foreground">
                Label:
              </span>
              {tags.map((tag) => (
                <label
                  key={tag.id}
                  className="inline-flex items-center gap-1.5 rounded-full border border-border bg-muted/40 px-2.5 py-1 text-xs cursor-pointer"
                >
                  <input
                    type="checkbox"
                    name="tag_ids"
                    value={tag.id}
                    className="accent-primary"
                  />
                  {tag.name}
                </label>
              ))}
            </div>
          )}

          <div className="flex items-end justify-end sm:col-span-1">
            <SubmitBtn />
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
