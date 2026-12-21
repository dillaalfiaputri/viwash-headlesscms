import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-4 text-center">
      <p className="text-sm font-semibold text-primary">404</p>
      <h2 className="text-2xl font-bold tracking-tight">
        Halaman Tidak Ditemukan
      </h2>
      <p className="max-w-md text-sm text-muted-foreground">
        Halaman atau pesanan yang Anda cari tidak tersedia.
      </p>
      <Link href="/dashboard" className={buttonVariants()}>
        Kembali ke Dashboard
      </Link>
    </div>
  );
}
