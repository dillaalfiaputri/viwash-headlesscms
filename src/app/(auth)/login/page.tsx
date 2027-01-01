import type { Metadata } from "next";
import Link from "next/link";
import { AuthPortal } from "@/components/auth/auth-portal";
import { SoapBubbles } from "@/components/ui/soap-bubbles";

export const metadata: Metadata = {
  title: "Masuk — viwash",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; mode?: string }>;
}) {
  const { error, mode } = await searchParams;
  const initialMode = mode === "signup" ? "signup" : "signin";

  return (
    <main className="relative flex min-h-screen w-full flex-col items-center justify-center overflow-hidden bg-[#FCE7F3] px-4 py-12">
      <SoapBubbles tone="light" />
      <div className="relative z-10 w-full max-w-[480px] space-y-5">
        <div className="text-center">
          <Link
            href="/"
            className="text-[28px] font-medium tracking-tight text-[#500724] hover:opacity-80"
          >
            viwash
          </Link>
        </div>

        <AuthPortal initialMode={initialMode} externalError={error} />
      </div>
    </main>
  );
}
