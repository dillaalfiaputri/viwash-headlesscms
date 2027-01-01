"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "@/actions/auth";
import type { UserRole } from "@/types/database";

const STAFF_ITEMS = [
  { href: "/dashboard", label: "Papan pesanan" },
  { href: "/orders/new", label: "Pesanan baru" },
];

const CUSTOMER_ITEMS = [
  { href: "/order", label: "Pesan cucian" },
  { href: "/my-orders", label: "Pesanan saya" },
];

const ADMIN_ITEMS = [
  { href: "/services", label: "Layanan & harga" },
  { href: "/cashiers", label: "Kelola kasir" },
  { href: "/summary", label: "Ringkasan" },
];

const ROLE_LABEL: Record<string, string> = {
  admin: "Admin",
  kasir: "Kasir",
  member: "Pelanggan",
};

export function DashboardSidebar({
  userName,
  userRole,
}: {
  userName?: string | null;
  userRole?: UserRole | string | null;
}) {
  const pathname = usePathname();
  const isAdmin = userRole === "admin";
  const isKasir = userRole === "kasir";
  const navItems = isAdmin
    ? [...STAFF_ITEMS, ...ADMIN_ITEMS]
    : isKasir
      ? STAFF_ITEMS
      : CUSTOMER_ITEMS;
  const displayRole = userRole ? ROLE_LABEL[userRole] ?? userRole : null;

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden min-h-screen w-[240px] shrink-0 flex-col gap-6 bg-[#0f5f52] p-8 text-white md:flex">
        <Link
          href="/dashboard"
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
                className={`rounded-full px-4 py-2 text-[17px] leading-normal transition-colors ${
                  isActive
                    ? "bg-[#c8f7c5] font-medium text-[#10231f]"
                    : "font-normal text-white/90 hover:bg-white/10 hover:text-white"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto flex flex-col gap-3 pt-6">
          {userName && (
            <div className="space-y-0.5 px-2">
              <p className="truncate text-sm font-medium text-white">
                {userName}
              </p>
              {displayRole && (
                <p className="text-xs tracking-wide text-[#c8f7c5]">
                  {displayRole}
                </p>
              )}
            </div>
          )}
          <form action={signOut}>
            <button
              type="submit"
              className="w-full cursor-pointer rounded-full px-4 py-2 text-left text-[17px] font-normal text-white/90 transition-colors hover:bg-white/10 hover:text-[#c8f7c5]"
            >
              Keluar
            </button>
          </form>
        </div>
      </aside>

      {/* Mobile Top Bar */}
      <header className="sticky top-0 z-30 flex flex-col gap-3 bg-[#0f5f52] px-4 py-3 text-white md:hidden">
        <div className="flex items-center justify-between">
          <Link
            href="/dashboard"
            className="text-[24px] font-medium tracking-tight text-white"
          >
            viwash
          </Link>
          <form action={signOut}>
            <button
              type="submit"
              className="cursor-pointer rounded-full bg-white/10 px-3.5 py-1.5 text-center text-sm font-normal text-white hover:bg-white/20"
            >
              Keluar
            </button>
          </form>
        </div>
        <nav
          className="flex gap-2 overflow-x-auto pb-0.5"
          aria-label="Navigasi seluler"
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
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-center text-sm transition-colors ${
                  isActive
                    ? "bg-[#c8f7c5] font-medium text-[#10231f]"
                    : "bg-white/10 text-white hover:bg-white/20"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </header>
    </>
  );
}
