import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex h-14 max-w-4xl items-center justify-between px-4 sm:px-6">
          <span className="text-base font-bold tracking-tight text-foreground">
            ViWash
          </span>
          <Link
            href="/login"
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            Masuk
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-16 sm:px-6 sm:py-24">
        <div className="max-w-xl space-y-5">
          <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Catat dan pantau pesanan laundry di satu tempat.
          </h1>
          <p className="text-base text-muted-foreground">
            Buat pesanan sesuai berat atau satuan, lihat estimasi biaya, dan
            cek status cucian dari antri sampai siap diambil.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link href="/login" className={buttonVariants()}>
              Masuk ke Akun
            </Link>
            <Link
              href="/dashboard"
              className={buttonVariants({ variant: "outline" })}
            >
              Buka Dashboard
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
