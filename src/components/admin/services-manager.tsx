"use client";

import { useActionState, useEffect, useState, useTransition } from "react";
import { useFormStatus } from "react-dom";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import {
  createService,
  toggleServiceActive,
  updateServicePrice,
} from "@/actions/services";
import { initialActionState } from "@/lib/action-state";
import { formatRupiah } from "@/lib/utils";
import type { Service } from "@/types/database";

function AddBtn() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full bg-[#BE185D] px-6 py-3 text-center text-sm font-medium text-white transition-colors hover:bg-[#9D174D] disabled:cursor-not-allowed disabled:opacity-60"
    >
      {pending && <Loader2 className="h-4 w-4 animate-spin" />}
      Tambah layanan
    </button>
  );
}

function ServiceCard({ service }: { service: Service }) {
  const router = useRouter();
  const [price, setPrice] = useState(String(service.price));
  const [isPending, startTransition] = useTransition();

  function handleSavePrice() {
    const num = Number(price);
    startTransition(async () => {
      const res = await updateServicePrice(service.id, num);
      if (res.success) {
        toast.success(res.message);
        router.refresh();
      } else {
        toast.error(res.message);
      }
    });
  }

  function handleToggle() {
    startTransition(async () => {
      const res = await toggleServiceActive(service.id, !service.is_active);
      if (res.success) {
        toast.success(res.message);
        router.refresh();
      } else {
        toast.error(res.message);
      }
    });
  }

  return (
    <div
      className={`flex flex-col gap-3 rounded-[16px] bg-white p-5 ${
        !service.is_active ? "opacity-65" : ""
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <h3 className="text-[20px] font-medium text-[#500724]">
          {service.name}
        </h3>
        <span className="shrink-0 rounded-full bg-[#FCE7F3] px-3 py-0.5 text-xs font-medium text-[#500724]">
          {service.unit === "kg" ? "Kiloan" : "Satuan"}
        </span>
      </div>

      {service.description && (
        <p className="text-sm text-[#831843]">{service.description}</p>
      )}

      <p className="text-sm text-[#831843]">
        Estimasi {service.duration_hours} jam · Saat ini{" "}
        <strong className="text-[#BE185D]">
          {formatRupiah(service.price)}/{service.unit}
        </strong>
      </p>

      <div className="mt-auto flex items-center gap-2 pt-2">
        <input
          type="number"
          min="1"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          aria-label={`Harga ${service.name}`}
          className="w-full rounded-[12px] bg-[#FDF2F8] px-3 py-2 text-sm text-[#500724] focus:outline-none focus:ring-2 focus:ring-[#BE185D]"
        />
        <button
          type="button"
          disabled={isPending}
          onClick={handleSavePrice}
          className="shrink-0 cursor-pointer rounded-full bg-[#BE185D] px-4 py-2 text-center text-xs font-medium text-white hover:bg-[#9D174D] disabled:opacity-60"
        >
          Simpan
        </button>
      </div>

      <button
        type="button"
        disabled={isPending}
        onClick={handleToggle}
        className="w-full cursor-pointer rounded-full bg-[#FDF2F8] px-4 py-2 text-center text-xs font-medium text-[#500724] hover:bg-[#FBCFE8] disabled:opacity-60"
      >
        {service.is_active ? "Nonaktifkan layanan" : "Aktifkan layanan"}
      </button>
    </div>
  );
}

export function ServicesManager({ services }: { services: Service[] }) {
  const router = useRouter();
  const [state, action] = useActionState(createService, initialActionState);

  useEffect(() => {
    if (!state.message) return;
    if (state.success) {
      toast.success(state.message);
      router.refresh();
    } else {
      toast.error(state.message);
    }
  }, [state, router]);

  return (
    <div className="flex flex-col gap-6">
      <form
        action={action}
        className="grid grid-cols-1 gap-3 rounded-[16px] bg-white p-5 sm:grid-cols-2 lg:grid-cols-6"
      >
        <input
          name="name"
          type="text"
          required
          placeholder="Nama layanan"
          className="rounded-[12px] bg-[#FDF2F8] px-3.5 py-2.5 text-sm text-[#500724] focus:outline-none focus:ring-2 focus:ring-[#BE185D] lg:col-span-2"
        />
        <select
          name="unit"
          defaultValue="kg"
          className="rounded-[12px] bg-[#FDF2F8] px-3.5 py-2.5 text-sm text-[#500724] focus:outline-none focus:ring-2 focus:ring-[#BE185D]"
        >
          <option value="kg">Kiloan (kg)</option>
          <option value="pcs">Satuan (pcs)</option>
        </select>
        <input
          name="price"
          type="number"
          required
          min="1"
          placeholder="Harga (Rp)"
          className="rounded-[12px] bg-[#FDF2F8] px-3.5 py-2.5 text-sm text-[#500724] focus:outline-none focus:ring-2 focus:ring-[#BE185D]"
        />
        <input
          name="duration_hours"
          type="number"
          required
          min="1"
          defaultValue="24"
          placeholder="Durasi (jam)"
          className="rounded-[12px] bg-[#FDF2F8] px-3.5 py-2.5 text-sm text-[#500724] focus:outline-none focus:ring-2 focus:ring-[#BE185D]"
        />
        <AddBtn />
      </form>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {services.map((service) => (
          <ServiceCard key={service.id} service={service} />
        ))}
      </div>
    </div>
  );
}
