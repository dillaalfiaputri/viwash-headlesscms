"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutGrid,
  PlusCircle,
  MessageCircle,
  ClipboardList,
  Tag,
  Users,
  BarChart3,
  LogOut,
} from "lucide-react";
import { signOut } from "@/actions/auth";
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
                    ? "bg-[#c8f7c5] font-medium text-[#10231f]"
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
              className="flex w-full cursor-pointer items-center gap-3 rounded-full px-4 py-2 text-left text-[17px] font-normal text-white/90 transition-colors hover:bg-white/10 hover:text-[#c8f7c5]"
            >
              <LogOut className="h-4 w-4 shrink-0" />
              Keluar
            </button>
          </form>
        </div>
      </aside>

      {/* Mobile Compact Header */}
      <header className="sticky top-0 z-30 flex items-center justify-between bg-[#0f5f52] px-4 py-3 text-white md:hidden">
        <Link
          href={isAdmin || isKasir ? "/dashboard" : "/order"}
          className="text-[22px] font-medium tracking-tight text-white"
        >
          viwash
        </Link>
        <form action={signOut}>
          <button
            type="submit"
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-xs font-medium text-white hover:bg-white/20"
          >
            <LogOut className="h-3.5 w-3.5" />
            Keluar
          </button>
        </form>
      </header>

      {/* Mobile Bottom Tab Navigation */}
      <nav
        aria-label="Navigasi bawah"
        className="fixed inset-x-0 bottom-0 z-40 flex items-center justify-around border-t border-[#0f5f52]/10 bg-white px-2 pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_20px_rgba(16,35,31,0.06)] md:hidden"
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
              className={`flex min-w-0 flex-1 flex-col items-center justify-center gap-1 py-2.5 text-[11px] transition-colors ${
                isActive
                  ? "font-medium text-[#0f5f52]"
                  : "font-normal text-[#4a625c]"
              }`}
            >
              <span
                className={`flex h-7 w-12 items-center justify-center rounded-full transition-colors ${
                  isActive ? "bg-[#c8f7c5]" : "bg-transparent"
                }`}
              >
                <NavIcon icon={item.icon} className="h-4 w-4" />
              </span>
              <span className="truncate">{item.shortLabel}</span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}
