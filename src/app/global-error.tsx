"use client";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="id">
      <body className="flex min-h-screen flex-col items-center justify-center bg-[#f1f7f4] px-6 text-center text-[#10231f]">
        <div className="max-w-md space-y-4 rounded-[24px] bg-white p-8">
          <h1 className="text-2xl font-medium">Terjadi kesalahan sistem</h1>
          <p className="text-sm text-[#4a625c]">
            {error.message || "Aplikasi mengalami kendala tak terduga."}
          </p>
          <button
            type="button"
            onClick={() => reset()}
            className="inline-flex cursor-pointer items-center justify-center rounded-full bg-[#0f5f52] px-6 py-3 text-sm font-medium text-white hover:bg-[#0c4f44]"
          >
            Muat ulang
          </button>
        </div>
      </body>
    </html>
  );
}
