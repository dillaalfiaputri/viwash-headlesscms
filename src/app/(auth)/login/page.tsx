import Link from "next/link";
import { ArrowLeft, Droplets, AlertCircle } from "lucide-react";
import { AuthPortal } from "@/components/auth/auth-portal";
import { MotionFadeIn } from "@/components/motion/motion-primitives";
import { buttonVariants } from "@/components/ui/button";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-4 py-12">
      <div
        aria-hidden
        className="pointer-events-none absolute -top-36 left-1/2 h-[360px] w-[640px] -translate-x-1/2 rounded-full bg-primary/10 blur-3xl"
      />

      <MotionFadeIn className="relative z-10 w-full max-w-md space-y-6">
        <div className="flex justify-start">
          <Link
            href="/"
            className={buttonVariants({
              variant: "ghost",
              size: "sm",
              className: "-ml-2 text-xs text-muted-foreground",
            })}
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Beranda
          </Link>
        </div>

        <div className="flex flex-col items-center text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-sm">
            <Droplets className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight">ViWash Laundry</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Masuk untuk memesan layanan atau memantau cucian Anda.
          </p>
        </div>

        {error && (
          <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <AuthPortal />
      </MotionFadeIn>
    </main>
  );
}
