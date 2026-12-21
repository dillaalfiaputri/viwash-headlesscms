"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-4 text-center">
      <h2 className="text-2xl font-bold tracking-tight">Terjadi Kesalahan</h2>
      <p className="max-w-md text-sm text-muted-foreground">
        Sistem gagal memuat halaman ini. Silakan coba muat ulang.
      </p>
      <Button onClick={reset}>Coba Lagi</Button>
    </div>
  );
}
