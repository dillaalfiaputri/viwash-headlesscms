import Link from "next/link";
import { Droplets, LogOut, ShieldCheck, User } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "@/actions/auth";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: profile } = user
    ? await supabase
        .from("profiles")
        .select("full_name, role")
        .eq("id", user.id)
        .single()
    : { data: null };

  const isAdmin = profile?.role === "admin";
  const initials = (profile?.full_name || user?.email || "VW")
    .split(" ")
    .map((part: string) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="sticky top-0 z-30 border-b border-border/80 bg-card/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link
            href="/dashboard"
            className="group flex items-center gap-2.5 font-bold tracking-tight"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-xs transition-transform group-hover:scale-105">
              <Droplets className="h-4.5 w-4.5" />
            </div>
            <div className="flex flex-col">
              <span className="text-base leading-none">ViWash</span>
              <span className="mt-0.5 text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                {isAdmin ? "Panel Operasional" : "Portal Pelanggan"}
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-2.5 sm:gap-3">
            {profile && (
              <div className="flex items-center gap-2.5 rounded-full border border-border/80 bg-muted/40 py-1 pl-1.5 pr-3">
                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/15 text-xs font-bold text-primary">
                  {initials}
                </div>
                <div className="hidden flex-col sm:flex">
                  <span className="max-w-[140px] truncate text-xs font-semibold leading-tight text-foreground">
                    {profile.full_name}
                  </span>
                  <span className="text-[10px] leading-tight text-muted-foreground">
                    {user?.email}
                  </span>
                </div>
                <Badge
                  variant={isAdmin ? "default" : "slate"}
                  className="inline-flex items-center gap-1 capitalize"
                >
                  {isAdmin ? (
                    <ShieldCheck className="h-3 w-3" />
                  ) : (
                    <User className="h-3 w-3" />
                  )}
                  {isAdmin ? "Admin" : "Member"}
                </Badge>
              </div>
            )}
            <form action={signOut}>
              <Button
                type="submit"
                variant="outline"
                size="sm"
                className="h-9 gap-1.5 rounded-full px-3.5"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Keluar</span>
              </Button>
            </form>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-7 sm:px-6 sm:py-9">
        {children}
      </main>

      <footer className="border-t border-border/60 bg-card/40 py-4 text-center text-xs text-muted-foreground">
        ViWash Laundry Management &bull; Layanan Bersih, Cepat &amp; Terpantau
      </footer>
    </div>
  );
}
