import { Droplets } from "lucide-react";
import { AuthPortal } from "@/components/auth/auth-portal";
import { MotionFadeIn } from "@/components/motion/motion-primitives";

export default function LoginPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-4 py-12">
      <MotionFadeIn className="w-full max-w-md space-y-6">
        <div className="flex flex-col items-center text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-sm">
            <Droplets className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight">ViWash Laundry</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Masuk untuk mengelola pesanan dan layanan laundry Anda.
          </p>
        </div>

        <AuthPortal />
      </MotionFadeIn>
    </main>
  );
}
