import Link from "next/link";
import { AuthPortal } from "@/components/auth/auth-portal";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-sm space-y-6">
        <div className="space-y-1">
          <Link
            href="/"
            className="text-xs text-muted-foreground underline-offset-4 hover:underline"
          >
            Kembali ke beranda
          </Link>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Masuk ke ViWash
          </h1>
          <p className="text-sm text-muted-foreground">
            Gunakan GitHub, email dan kata sandi, atau Magic Link.
          </p>
        </div>

        {error && (
          <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
            {error}
          </p>
        )}

        <AuthPortal />
      </div>
    </main>
  );
}
