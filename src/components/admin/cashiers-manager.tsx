"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { updateUserRole } from "@/actions/profiles";
import type { Profile, UserRole } from "@/types/database";

const ROLE_OPTIONS: { value: UserRole; label: string }[] = [
  { value: "member", label: "Pelanggan" },
  { value: "kasir", label: "Kasir" },
  { value: "admin", label: "Admin" },
];

function ProfileListSection({
  title,
  emptyText,
  items,
  currentUserId,
  isPending,
  onRoleChange,
}: {
  title: string;
  emptyText: string;
  items: Profile[];
  currentUserId: string;
  isPending: boolean;
  onRoleChange: (userId: string, nextRole: UserRole) => void;
}) {
  return (
    <section className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h2 className="text-[20px] font-medium text-[#500724]">{title}</h2>
        <span className="rounded-full bg-white px-3 py-0.5 text-sm font-medium text-[#831843]">
          {items.length}
        </span>
      </div>

      <div className="overflow-hidden rounded-[16px] bg-white">
        <div className="divide-y divide-[#FDF2F8]">
          {items.map((p) => {
            const isMe = p.id === currentUserId;
            return (
              <div
                key={p.id}
                className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <p className="truncate text-[18px] font-medium text-[#500724]">
                    {p.full_name} {isMe ? "(Anda)" : ""}
                  </p>
                  <p className="text-sm text-[#831843]">
                    {p.phone || "Belum ada nomor HP"}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {ROLE_OPTIONS.map((opt) => {
                    const active = p.role === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        disabled={isPending || active}
                        onClick={() => onRoleChange(p.id, opt.value)}
                        className={`cursor-pointer rounded-full px-4 py-1.5 text-center text-sm transition-colors disabled:cursor-default ${
                          active
                            ? "bg-[#FCE7F3] font-medium text-[#500724]"
                            : "bg-[#FDF2F8] text-[#831843] hover:bg-[#FBCFE8] hover:text-[#500724]"
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}

          {items.length === 0 && (
            <p className="p-8 text-center text-sm text-[#831843]">
              {emptyText}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

export function CashiersManager({
  profiles,
  currentUserId,
}: {
  profiles: Profile[];
  currentUserId: string;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function handleRoleChange(userId: string, nextRole: UserRole) {
    startTransition(async () => {
      const res = await updateUserRole(userId, nextRole);
      if (res.success) {
        toast.success(res.message);
        router.refresh();
      } else {
        toast.error(res.message);
      }
    });
  }

  const staff = profiles.filter((p) => p.role === "admin" || p.role === "kasir");
  const customers = profiles.filter((p) => p.role === "member");

  return (
    <div className="flex flex-col gap-7">
      <ProfileListSection
        title="Admin & Kasir"
        emptyText="Belum ada admin atau kasir."
        items={staff}
        currentUserId={currentUserId}
        isPending={isPending}
        onRoleChange={handleRoleChange}
      />

      <ProfileListSection
        title="Pelanggan"
        emptyText="Belum ada pelanggan terdaftar."
        items={customers}
        currentUserId={currentUserId}
        isPending={isPending}
        onRoleChange={handleRoleChange}
      />
    </div>
  );
}
