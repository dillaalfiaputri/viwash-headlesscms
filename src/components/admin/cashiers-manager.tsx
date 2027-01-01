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

  return (
    <div className="overflow-hidden rounded-[16px] bg-white">
      <div className="divide-y divide-[#f1f7f4]">
        {profiles.map((p) => {
          const isMe = p.id === currentUserId;
          return (
            <div
              key={p.id}
              className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <p className="truncate text-[18px] font-medium text-[#10231f]">
                  {p.full_name} {isMe ? "(Anda)" : ""}
                </p>
                <p className="text-sm text-[#4a625c]">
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
                      onClick={() => handleRoleChange(p.id, opt.value)}
                      className={`cursor-pointer rounded-full px-4 py-1.5 text-center text-sm transition-colors disabled:cursor-default ${
                        active
                          ? "bg-[#c8f7c5] font-medium text-[#10231f]"
                          : "bg-[#f1f7f4] text-[#4a625c] hover:bg-[#dcebe5] hover:text-[#10231f]"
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

        {profiles.length === 0 && (
          <p className="p-8 text-center text-sm text-[#4a625c]">
            Belum ada pengguna terdaftar.
          </p>
        )}
      </div>
    </div>
  );
}
