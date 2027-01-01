import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { SoapBubbles } from "@/components/ui/soap-bubbles";

export default async function HomePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    redirect("/dashboard");
  }

  return (
    <main className="relative flex min-h-screen w-full flex-col items-center justify-center overflow-hidden bg-[#FCE7F3] px-6 py-16 text-center text-[#500724]">
      <SoapBubbles tone="light" />
      <div className="relative z-10 flex max-w-4xl flex-col items-center gap-8">
        <p className="text-[28px] font-medium leading-normal tracking-tight sm:text-[36px]">
          viwash
        </p>

        <h1 className="text-[44px] font-medium leading-[1.08] tracking-tight sm:text-[68px] lg:text-[88px]">
          Urus cucian
          <br />
          semudah balas chat.
        </h1>

        <p className="max-w-2xl text-[18px] font-normal leading-normal text-[#500724]/85 sm:text-[22px]">
          Pesan laundry kiloan atau satuan, cek estimasi biaya, dan pantau
          status cucian dalam satu tempat.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
          <Link
            href="/login"
            className="inline-flex items-center justify-center rounded-full bg-[#BE185D] px-6 py-3.5 text-center text-[18px] font-medium text-white transition-opacity hover:opacity-90"
          >
            Masuk
          </Link>
          <Link
            href="/login?mode=signup"
            className="inline-flex items-center justify-center rounded-full bg-white px-6 py-3.5 text-center text-[18px] font-medium text-[#500724] transition-opacity hover:opacity-90"
          >
            Daftar
          </Link>
        </div>
      </div>
      {/* Subtle bottom laundry water wave */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 120"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-16 w-full text-[#FBCFE8]/70 sm:h-24"
      >
        <path
          fill="currentColor"
          d="M0,64 C240,120 480,0 720,56 C960,112 1200,16 1440,64 L1440,120 L0,120 Z"
        />
      </svg>
    </main>
  );
}
