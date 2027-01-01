import type { Metadata } from "next";
import Link from "next/link";
import { AuthPortal } from "@/components/auth/auth-portal";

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
    <main className="flex min-h-screen w-full flex-col items-center justify-center bg-[#0f5f52] px-4 py-12">
      <div className="w-full max-w-[480px] space-y-5">
        <div className="text-center">
          <Link
            href="/"
            className="text-[28px] font-medium tracking-tight text-white hover:opacity-90"
          >
            viwash
          </Link>
        </div>

        <AuthPortal initialMode={initialMode} externalError={error} />
      </div>
    </main>
  );
}
