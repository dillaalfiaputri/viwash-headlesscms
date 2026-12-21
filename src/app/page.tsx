import Link from "next/link";
import {
  Droplets,
  ArrowRight,
  ShieldCheck,
  Zap,
  Layers,
  Sparkles,
  CheckCircle2,
} from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import {
  MotionFadeIn,
  MotionStagger,
  MotionStaggerItem,
} from "@/components/motion/motion-primitives";

export default function HomePage() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-background">
      {/* Dekorasi latar lembut */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-40 left-1/2 h-[420px] w-[780px] -translate-x-1/2 rounded-full bg-primary/10 blur-3xl"
      />

      {/* Top Navigation */}
      <header className="relative z-10 mx-auto flex h-16 max-w-5xl items-center justify-between px-6">
        <div className="flex items-center gap-2.5 font-bold tracking-tight">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-xs">
            <Droplets className="h-4.5 w-4.5" />
          </div>
          <span className="text-base">ViWash</span>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/login"
            className={buttonVariants({ variant: "ghost", size: "sm" })}
          >
            Masuk
          </Link>
          <Link href="/dashboard" className={buttonVariants({ size: "sm" })}>
            Dashboard
          </Link>
        </div>
      </header>

      <main className="relative z-10 mx-auto flex max-w-5xl flex-col justify-center px-6 pb-20 pt-10 sm:pt-16">
        <MotionFadeIn className="space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3.5 py-1 text-xs font-medium text-primary">
            <Sparkles className="h-3.5 w-3.5" />
            Sistem Manajemen &amp; Pelacakan Laundry Modern
          </div>

          <h1 className="max-w-3xl text-4xl font-bold tracking-tight text-foreground sm:text-5xl sm:leading-[1.15]">
            Operasional Laundry Lebih Rapi, Status Cucian Terpantau Jelas
          </h1>

          <p className="max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            Pelanggan dapat membuat pesanan dengan estimasi biaya transparan dan
            melacak tahapan cucian secara real-time, sementara admin mengelola
            antrian operasional dari satu dashboard terpadu.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link
              href="/login"
              className={buttonVariants({
                size: "lg",
                className: "shadow-sm",
              })}
            >
              Mulai Sekarang
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/dashboard"
              className={buttonVariants({ variant: "outline", size: "lg" })}
            >
              Buka Dashboard
            </Link>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
              Kalkulasi biaya otomatis
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
              5 tahapan pelacakan cucian
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
              Akses terpisah Member &amp; Admin
            </span>
          </div>
        </MotionFadeIn>

        <MotionStagger className="mt-14 grid gap-4 sm:grid-cols-3">
          <MotionStaggerItem>
            <Card className="h-full border-border/80 transition-colors hover:border-primary/30">
              <CardHeader>
                <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Zap className="h-5 w-5" />
                </div>
                <CardTitle>Pemesanan Instan</CardTitle>
                <CardDescription>
                  Pilih paket cuci kering, setrika, atau express dengan estimasi
                  harga langsung sebelum pesanan dikirim.
                </CardDescription>
              </CardHeader>
            </Card>
          </MotionStaggerItem>

          <MotionStaggerItem>
            <Card className="h-full border-border/80 transition-colors hover:border-primary/30">
              <CardHeader>
                <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Layers className="h-5 w-5" />
                </div>
                <CardTitle>Pelacakan Real-Time</CardTitle>
                <CardDescription>
                  Pantau perjalanan pakaian mulai dari Antri, Dicuci, Setrika,
                  Siap Diambil, hingga Selesai.
                </CardDescription>
              </CardHeader>
            </Card>
          </MotionStaggerItem>

          <MotionStaggerItem>
            <Card className="h-full border-border/80 transition-colors hover:border-primary/30">
              <CardHeader>
                <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <CardTitle>Hak Akses Terkontrol</CardTitle>
                <CardDescription>
                  Keamanan berlapis berbasis peran: pelanggan fokus memesan &amp;
                  melacak, admin mengelola status cucian.
                </CardDescription>
              </CardHeader>
            </Card>
          </MotionStaggerItem>
        </MotionStagger>
      </main>
    </div>
  );
}
