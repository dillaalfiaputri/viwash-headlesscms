import Link from "next/link";
import { Droplets, ArrowRight, ShieldCheck, Zap, Layers } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { MotionFadeIn } from "@/components/motion/motion-primitives";

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-5xl flex-col justify-center px-6 py-16">
      <MotionFadeIn className="space-y-6">
        <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-muted-foreground shadow-xs">
          <Droplets className="h-3.5 w-3.5 text-primary" />
          ViWash Laundry
        </div>

        <h1 className="max-w-2xl text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
          Kelola Operasional Laundry Lebih Mudah &amp; Rapi
        </h1>

        <p className="max-w-xl text-base text-muted-foreground">
          Catat pesanan pelanggan, pantau proses cucian dari antri sampai siap
          diambil, dan atur layanan laundry dalam satu tempat.
        </p>

        <div className="flex flex-wrap gap-3 pt-2">
          <Link href="/login" className={buttonVariants({ size: "lg" })}>
            Masuk ke ViWash
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/dashboard"
            className={buttonVariants({ variant: "outline", size: "lg" })}
          >
            Buka Dashboard
          </Link>
        </div>
      </MotionFadeIn>

      <div className="mt-14 grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader>
            <Zap className="mb-2 h-5 w-5 text-primary" />
            <CardTitle>Catat Pesanan Cepat</CardTitle>
            <CardDescription>
              Pilih layanan, masukkan berat atau jumlah cucian, dan total harga
              langsung dihitung otomatis.
            </CardDescription>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <ShieldCheck className="mb-2 h-5 w-5 text-primary" />
            <CardTitle>Aman &amp; Teratur</CardTitle>
            <CardDescription>
              Masuk dengan akun Anda untuk melihat dan mengelola riwayat pesanan
              dengan aman.
            </CardDescription>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <Layers className="mb-2 h-5 w-5 text-primary" />
            <CardTitle>Pantau Status Cucian</CardTitle>
            <CardDescription>
              Cari pesanan dan saring berdasarkan status: antri, dicuci,
              setrika, siap diambil, hingga selesai.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    </main>
  );
}
