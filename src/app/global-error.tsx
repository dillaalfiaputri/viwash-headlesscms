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
      <body className="flex min-h-screen flex-col items-center justify-center bg-[#FDF2F8] px-6 text-center text-[#500724]">
        <div className="max-w-md space-y-4 rounded-[24px] bg-white p-8">
          <h1 className="text-2xl font-medium">Terjadi kesalahan sistem</h1>
          <p className="text-sm text-[#831843]">
            {error.message || "Aplikasi mengalami kendala tak terduga."}
          </p>
          <button
            type="button"
            onClick={() => reset()}
            className="inline-flex cursor-pointer items-center justify-center rounded-full bg-[#BE185D] px-6 py-3 text-sm font-medium text-white hover:bg-[#9D174D]"
          >
            Muat ulang
          </button>
        </div>
      </body>
    </html>
  );
}
