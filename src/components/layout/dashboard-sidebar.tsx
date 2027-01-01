"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import {
  LayoutGrid,
  PlusCircle,
  MessageCircle,
  ClipboardList,
  Tag,
  Users,
  BarChart3,
  LogOut,
  Pencil,
  X,
  Loader2,
  Eye,
  EyeOff,
} from "lucide-react";
import { changePassword, signOut } from "@/actions/auth";
import { updateOwnProfile } from "@/actions/profiles";
import type { UserRole } from "@/types/database";

type NavItem = {
  href: string;
  label: string;
  shortLabel: string;
  icon: "board" | "new" | "chat" | "orders" | "services" | "cashiers" | "summary";
};

const STAFF_ITEMS: NavItem[] = [
  { href: "/dashboard", label: "Papan pesanan", shortLabel: "Papan", icon: "board" },
  { href: "/orders/new", label: "Pesanan baru", shortLabel: "Baru", icon: "new" },
];

const CUSTOMER_ITEMS: NavItem[] = [
  { href: "/order", label: "Pesan cucian", shortLabel: "Pesan", icon: "chat" },
  { href: "/my-orders", label: "Pesanan saya", shortLabel: "Pesanan", icon: "orders" },
];

const ADMIN_ITEMS: NavItem[] = [
  { href: "/services", label: "Layanan & harga", shortLabel: "Layanan", icon: "services" },
  { href: "/cashiers", label: "Kelola kasir", shortLabel: "Kasir", icon: "cashiers" },
  { href: "/summary", label: "Ringkasan", shortLabel: "Ringkas", icon: "summary" },
];

const ROLE_LABEL: Record<string, string> = {
  admin: "Admin",
  kasir: "Kasir",
  member: "Pelanggan",
};

function NavIcon({ icon, className }: { icon: NavItem["icon"]; className?: string }) {
  switch (icon) {
    case "board":
      return <LayoutGrid className={className} />;
    case "new":
      return <PlusCircle className={className} />;
    case "chat":
      return <MessageCircle className={className} />;
    case "orders":
      return <ClipboardList className={className} />;
    case "services":
      return <Tag className={className} />;
    case "cashiers":
      return <Users className={className} />;
    case "summary":
      return <BarChart3 className={className} />;
  }
}

export function DashboardSidebar({
  userName,
  userPhone,
  userRole,
}: {
  userName?: string | null;
  userPhone?: string | null;
  userRole?: UserRole | string | null;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [editOpen, setEditOpen] = useState(false);
  const [modalTab, setModalTab] = useState<"profile" | "password">("profile");
  const [nameInput, setNameInput] = useState(userName ?? "");
  const [phoneInput, setPhoneInput] = useState(userPhone ?? "");
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showOldPass, setShowOldPass] = useState(false);
  const [showNewPass, setShowNewPass] = useState(false);
  const [isSaving, startSave] = useTransition();

  const isAdmin = userRole === "admin";
  const isKasir = userRole === "kasir";
  const navItems = isAdmin
    ? [...STAFF_ITEMS, ...ADMIN_ITEMS]
    : isKasir
      ? STAFF_ITEMS
      : CUSTOMER_ITEMS;
  const displayRole = userRole ? ROLE_LABEL[userRole] ?? userRole : null;

  function openEditModal() {
    setModalTab("profile");
    setNameInput(userName ?? "");
    setPhoneInput(userPhone ?? "");
    setOldPassword("");
    setNewPassword("");
    setEditOpen(true);
  }

  function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    startSave(async () => {
      const res = await updateOwnProfile(nameInput, phoneInput);
      if (res.success) {
        toast.success(res.message);
        setEditOpen(false);
        router.refresh();
      } else {
        toast.error(res.message);
      }
    });
  }

  function handleChangePassword(e: React.FormEvent) {
    e.preventDefault();
    startSave(async () => {
      const res = await changePassword(oldPassword, newPassword);
      if (res.success) {
        toast.success(res.message);
        setOldPassword("");
        setNewPassword("");
        setEditOpen(false);
      } else {
        toast.error(res.message);
      }
    });
  }

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden min-h-screen w-[240px] shrink-0 flex-col gap-6 bg-[#BE185D] p-8 text-white md:flex">
        <Link
          href={isAdmin || isKasir ? "/dashboard" : "/order"}
          className="text-[30px] font-medium leading-normal tracking-tight text-white"
        >
          viwash
        </Link>

        <nav className="flex flex-col gap-2" aria-label="Navigasi utama">
          {navItems.map((item) => {
            const isActive =
              item.href === "/dashboard"
                ? pathname === "/dashboard" ||
                  (pathname.startsWith("/orders/") && pathname !== "/orders/new")
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={`flex items-center gap-3 rounded-full px-4 py-2 text-[17px] leading-normal transition-colors ${
                  isActive
                    ? "bg-[#FCE7F3] font-medium text-[#500724]"
                    : "font-normal text-white/90 hover:bg-white/10 hover:text-white"
                }`}
              >
                <NavIcon icon={item.icon} className="h-4 w-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto flex flex-col gap-3 pt-6">
          {userName && (
            <div className="space-y-0.5 px-2">
              <div className="flex items-center justify-between gap-2">
                <p className="truncate text-sm font-medium text-white">
                  {userName}
                </p>
                <button
                  type="button"
                  onClick={openEditModal}
                  title="Ubah profil"
                  aria-label="Ubah profil"
                  className="shrink-0 cursor-pointer rounded-full p-1 text-white/75 transition-colors hover:bg-white/15 hover:text-white"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
              </div>
              {displayRole && (
                <p className="text-xs tracking-wide text-[#FCE7F3]">
                  {displayRole}
                </p>
              )}
            </div>
          )}
          <form action={signOut}>
            <button
              type="submit"
              className="flex w-full cursor-pointer items-center gap-3 rounded-full px-4 py-2 text-left text-[17px] font-normal text-white/90 transition-colors hover:bg-white/10 hover:text-[#FCE7F3]"
            >
              <LogOut className="h-4 w-4 shrink-0" />
              Keluar
            </button>
          </form>
        </div>
      </aside>

      {/* Mobile Compact Header */}
      <header className="sticky top-0 z-30 flex items-center justify-between bg-[#BE185D] px-4 py-3 text-white md:hidden">
        <Link
          href={isAdmin || isKasir ? "/dashboard" : "/order"}
          className="text-[22px] font-medium tracking-tight text-white"
        >
          viwash
        </Link>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={openEditModal}
            aria-label="Ubah profil"
            className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-white/10 px-3 py-1.5 text-xs font-medium text-white hover:bg-white/20"
          >
            <Pencil className="h-3 w-3" />
            Profil
          </button>
          <form action={signOut}>
            <button
              type="submit"
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-xs font-medium text-white hover:bg-white/20"
            >
              <LogOut className="h-3.5 w-3.5" />
              Keluar
            </button>
          </form>
        </div>
      </header>

      {/* Mobile Floating Bottom Tab Navigation */}
      <nav
        aria-label="Navigasi bawah"
        className="fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-40 flex items-center justify-around rounded-full border border-white/15 bg-[#BE185D]/90 px-2 py-1.5 text-white shadow-[0_8px_30px_rgba(16,35,31,0.28)] backdrop-blur-md md:hidden"
      >
        {navItems.map((item) => {
          const isActive =
            item.href === "/dashboard"
              ? pathname === "/dashboard" ||
                (pathname.startsWith("/orders/") && pathname !== "/orders/new")
              : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive ? "page" : undefined}
              className={`flex min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-full py-1.5 text-[11px] transition-colors ${
                isActive
                  ? "bg-[#FCE7F3] font-medium text-[#500724]"
                  : "font-normal text-white/80 hover:text-white"
              }`}
            >
              <NavIcon icon={item.icon} className="h-4 w-4" />
              <span className="truncate">{item.shortLabel}</span>
            </Link>
          );
        })}
      </nav>

      {/* Styled Profile & Password Modal */}
      {editOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-profile-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#500724]/40 p-4 backdrop-blur-xs"
        >
          <div className="flex w-full max-w-[420px] flex-col gap-4 rounded-[24px] bg-white p-6 text-[#500724] shadow-xl">
            <div className="flex items-center justify-between">
              <h2
                id="edit-profile-title"
                className="text-[22px] font-medium text-[#500724]"
              >
                Pengaturan akun
              </h2>
              <button
                type="button"
                onClick={() => setEditOpen(false)}
                aria-label="Tutup"
                className="cursor-pointer rounded-full p-1.5 text-[#831843] hover:bg-[#FDF2F8]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Tab Profil / Kata Sandi */}
            <div className="grid grid-cols-2 rounded-full bg-[#FDF2F8] p-1">
              <button
                type="button"
                onClick={() => setModalTab("profile")}
                className={`cursor-pointer rounded-full py-2 text-center text-sm font-medium transition-colors ${
                  modalTab === "profile"
                    ? "bg-[#FCE7F3] text-[#500724]"
                    : "text-[#831843] hover:text-[#500724]"
                }`}
              >
                Profil
              </button>
              <button
                type="button"
                onClick={() => setModalTab("password")}
                className={`cursor-pointer rounded-full py-2 text-center text-sm font-medium transition-colors ${
                  modalTab === "password"
                    ? "bg-[#FCE7F3] text-[#500724]"
                    : "text-[#831843] hover:text-[#500724]"
                }`}
              >
                Kata sandi
              </button>
            </div>

            {modalTab === "profile" ? (
              <form onSubmit={handleSaveProfile} className="flex flex-col gap-4">
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="profile_name"
                    className="text-sm font-medium text-[#500724]"
                  >
                    Nama
                  </label>
                  <input
                    id="profile_name"
                    type="text"
                    required
                    minLength={2}
                    maxLength={100}
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    placeholder="Nama kamu"
                    className="w-full rounded-[12px] border border-[#FBCFE8] bg-white px-4 py-3 text-[16px] text-[#500724] focus:border-[#BE185D] focus:outline-none focus:ring-2 focus:ring-[#BE185D]/15"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="profile_phone"
                    className="text-sm font-medium text-[#500724]"
                  >
                    Nomor HP
                  </label>
                  <input
                    id="profile_phone"
                    type="tel"
                    maxLength={30}
                    value={phoneInput}
                    onChange={(e) => setPhoneInput(e.target.value)}
                    placeholder="0812xxxxxxxx"
                    className="w-full rounded-[12px] border border-[#FBCFE8] bg-white px-4 py-3 text-[16px] text-[#500724] focus:border-[#BE185D] focus:outline-none focus:ring-2 focus:ring-[#BE185D]/15"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setEditOpen(false)}
                    className="cursor-pointer rounded-full bg-[#FDF2F8] px-5 py-2.5 text-sm font-medium text-[#831843] hover:bg-[#FCE7F3]"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={isSaving}
                    className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full bg-[#BE185D] px-6 py-2.5 text-sm font-medium text-white hover:bg-[#9D174D] disabled:opacity-60"
                  >
                    {isSaving && <Loader2 className="h-4 w-4 animate-spin" />}
                    Simpan
                  </button>
                </div>
              </form>
            ) : (
              <form
                onSubmit={handleChangePassword}
                className="flex flex-col gap-4"
              >
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="old_password"
                    className="text-sm font-medium text-[#500724]"
                  >
                    Kata sandi lama
                  </label>
                  <div className="relative">
                    <input
                      id="old_password"
                      type={showOldPass ? "text" : "password"}
                      required
                      minLength={6}
                      value={oldPassword}
                      onChange={(e) => setOldPassword(e.target.value)}
                      placeholder="Masukkan kata sandi lama"
                      className="w-full rounded-[12px] border border-[#FBCFE8] bg-white px-4 py-3 pr-11 text-[16px] text-[#500724] focus:border-[#BE185D] focus:outline-none focus:ring-2 focus:ring-[#BE185D]/15"
                    />
                    <button
                      type="button"
                      onClick={() => setShowOldPass((v) => !v)}
                      aria-label={
                        showOldPass ? "Sembunyikan sandi" : "Lihat sandi"
                      }
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer rounded-full p-1.5 text-[#831843] hover:bg-[#FDF2F8]"
                    >
                      {showOldPass ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="new_password"
                    className="text-sm font-medium text-[#500724]"
                  >
                    Kata sandi baru
                  </label>
                  <div className="relative">
                    <input
                      id="new_password"
                      type={showNewPass ? "text" : "password"}
                      required
                      minLength={6}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Minimal 6 karakter"
                      className="w-full rounded-[12px] border border-[#FBCFE8] bg-white px-4 py-3 pr-11 text-[16px] text-[#500724] focus:border-[#BE185D] focus:outline-none focus:ring-2 focus:ring-[#BE185D]/15"
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPass((v) => !v)}
                      aria-label={
                        showNewPass ? "Sembunyikan sandi" : "Lihat sandi"
                      }
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer rounded-full p-1.5 text-[#831843] hover:bg-[#FDF2F8]"
                    >
                      {showNewPass ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setEditOpen(false)}
                    className="cursor-pointer rounded-full bg-[#FDF2F8] px-5 py-2.5 text-sm font-medium text-[#831843] hover:bg-[#FCE7F3]"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={isSaving}
                    className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full bg-[#BE185D] px-6 py-2.5 text-sm font-medium text-white hover:bg-[#9D174D] disabled:opacity-60"
                  >
                    {isSaving && <Loader2 className="h-4 w-4 animate-spin" />}
                    Ganti sandi
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
