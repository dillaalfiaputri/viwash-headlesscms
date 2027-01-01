import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export default async function HomePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    redirect("/dashboard");
  }

  return (
    <main className="flex min-h-screen w-full flex-col items-center justify-center bg-[#0f5f52] px-6 py-16 text-center text-white">
      <div className="flex max-w-4xl flex-col items-center gap-8">
        <p className="text-[28px] font-medium leading-normal tracking-tight sm:text-[36px]">
          viwash
        </p>

        <h1 className="text-[44px] font-medium leading-[1.08] tracking-tight sm:text-[68px] lg:text-[88px]">
          Catat cucian
          <br />
          semudah balas chat.
        </h1>

        <p className="max-w-2xl text-[18px] font-normal leading-normal text-white/95 sm:text-[22px]">
          Pesanan kiloan atau satuan, estimasi biaya, dan status dalam satu
          tempat.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
          <Link
            href="/login"
            className="inline-flex items-center justify-center rounded-full bg-[#c8f7c5] px-6 py-3.5 text-center text-[18px] font-medium text-[#10231f] transition-opacity hover:opacity-90"
          >
            Masuk
          </Link>
          <Link
            href="/login?mode=signup"
            className="inline-flex items-center justify-center rounded-full bg-white px-6 py-3.5 text-center text-[18px] font-medium text-[#10231f] transition-opacity hover:opacity-90"
          >
            Daftar
          </Link>
        </div>
      </div>
    </main>
  );
}
