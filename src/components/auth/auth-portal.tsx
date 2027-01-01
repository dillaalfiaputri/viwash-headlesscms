"use client";

import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";
import {
  Github,
  Loader2,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import {
  signInWithEmail,
  signUpWithEmail,
  sendMagicLink,
} from "@/actions/auth";

function SubmitButton({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#BE185D] px-6 py-3.5 text-[18px] font-medium text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
    >
      {pending ? (
        <>
          <Loader2 className="h-5 w-5 animate-spin" />
          Memproses...
        </>
      ) : (
        label
      )}
    </button>
  );
}

export function AuthPortal({
  initialMode = "signin",
  externalError,
}: {
  initialMode?: "signin" | "signup";
  externalError?: string;
}) {
  const [tab, setTab] = useState<"password" | "magic">("password");
  const [mode, setMode] = useState<"signin" | "signup">(initialMode);
  const [showPassword, setShowPassword] = useState(false);
  const [oauthLoading, setOauthLoading] = useState(false);

  const [signInState, signInAction] = useActionState(
    signInWithEmail,
    { success: false }
  );
  const [signUpState, signUpAction] = useActionState(
    signUpWithEmail,
    { success: false }
  );
  const [magicState, magicAction] = useActionState(
    sendMagicLink,
    { success: false }
  );

  const loginState = mode === "signin" ? signInState : signUpState;
  const loginAction = mode === "signin" ? signInAction : signUpAction;

  async function handleGitHubLogin() {
    setOauthLoading(true);
    const supabase = createClient();
    const redirectTo = `${window.location.origin}/auth/callback`;
    await supabase.auth.signInWithOAuth({
      provider: "github",
      options: { redirectTo },
    });
  }

  return (
    <div className="flex w-full flex-col gap-4 rounded-[24px] bg-white p-7 sm:p-10">
      <h1 className="text-[28px] font-medium leading-normal text-[#500724] sm:text-[32px]">
        {tab === "magic"
          ? "Magic Link viwash"
          : mode === "signin"
            ? "Masuk ke viwash"
            : "Daftar ke viwash"}
      </h1>

      {externalError && (
        <div className="flex items-start gap-2 rounded-[12px] border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{externalError}</span>
        </div>
      )}

      {/* 1-Click GitHub OAuth — clearly styled as a button with centered text */}
      <button
        type="button"
        onClick={handleGitHubLogin}
        disabled={oauthLoading}
        className="flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-full border-2 border-[#BE185D]/20 bg-white px-6 py-3.5 text-center text-[17px] font-medium text-[#500724] transition-colors hover:border-[#BE185D]/40 hover:bg-[#FDF2F8] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {oauthLoading ? (
          <Loader2 className="h-5 w-5 animate-spin text-[#BE185D]" />
        ) : (
          <Github className="h-5 w-5 text-[#500724]" />
        )}
        <span>Lanjutkan dengan GitHub</span>
      </button>

      <div className="relative py-1">
        <div className="absolute inset-0 flex items-center">
          <span className="w-full border-t border-[#FBCFE8]" />
        </div>
        <div className="relative flex justify-center text-xs uppercase tracking-wide">
          <span className="bg-white px-3 text-[#831843]">atau</span>
        </div>
      </div>

      {tab === "password" ? (
        <form action={loginAction} className="flex flex-col gap-4">
          {mode === "signup" && (
            <div className="space-y-1.5">
              <label htmlFor="full_name" className="sr-only">
                Nama
              </label>
              <input
                id="full_name"
                name="full_name"
                type="text"
                autoComplete="name"
                placeholder="Nama"
                required
                className="w-full rounded-[12px] bg-[#FDF2F8] p-4 text-[18px] text-[#500724] placeholder:text-[#831843] focus:outline-none focus:ring-2 focus:ring-[#BE185D]"
              />
            </div>
          )}

          <div className="space-y-1.5">
            <label htmlFor="email" className="sr-only">
              Alamat email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="Alamat email"
              required
              className="w-full rounded-[12px] bg-[#FDF2F8] p-4 text-[18px] text-[#500724] placeholder:text-[#831843] focus:outline-none focus:ring-2 focus:ring-[#BE185D]"
            />
            {loginState.fieldErrors?.email && (
              <p className="px-1 text-sm text-red-600">
                {loginState.fieldErrors.email[0]}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <label htmlFor="password" className="sr-only">
              Kata sandi
            </label>
            <div className="relative">
              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete={
                  mode === "signin" ? "current-password" : "new-password"
                }
                placeholder="Kata sandi"
                required
                className="w-full rounded-[12px] bg-[#FDF2F8] p-4 pr-12 text-[18px] text-[#500724] placeholder:text-[#831843] focus:outline-none focus:ring-2 focus:ring-[#BE185D]"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={
                  showPassword
                    ? "Sembunyikan kata sandi"
                    : "Tampilkan kata sandi"
                }
                className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer rounded-full p-2 text-[#831843] transition-colors hover:bg-[#FBCFE8] hover:text-[#500724]"
              >
                {showPassword ? (
                  <EyeOff className="h-5 w-5" />
                ) : (
                  <Eye className="h-5 w-5" />
                )}
              </button>
            </div>
            {loginState.fieldErrors?.password && (
              <p className="px-1 text-sm text-red-600">
                {loginState.fieldErrors.password[0]}
              </p>
            )}
          </div>

          {loginState.message && (
            <div
              className={`flex items-start gap-2 rounded-[12px] px-4 py-3 text-sm ${
                loginState.success
                  ? "bg-[#FCE7F3] text-[#500724]"
                  : "border border-red-200 bg-red-50 text-red-700"
              }`}
            >
              {loginState.success ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#BE185D]" />
              ) : (
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              )}
              <span>{loginState.message}</span>
            </div>
          )}

          <SubmitButton
            label={mode === "signin" ? "Masuk ke akun" : "Daftar akun baru"}
          />

          <button
            type="button"
            onClick={() => setTab("magic")}
            className="w-fit cursor-pointer text-[16px] font-normal text-[#BE185D] hover:underline"
          >
            Atau kirim Magic Link ke email
          </button>

          <button
            type="button"
            onClick={() => setMode(mode === "signin" ? "signup" : "signin")}
            className="w-fit cursor-pointer text-[16px] font-normal text-[#BE185D] hover:underline"
          >
            {mode === "signin"
              ? "Belum punya akun? Daftar sekarang"
              : "Sudah punya akun? Masuk di sini"}
          </button>
        </form>
      ) : (
        <form action={magicAction} className="flex flex-col gap-4">
          <div className="space-y-1.5">
            <label htmlFor="magic-email" className="sr-only">
              Alamat email
            </label>
            <input
              id="magic-email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="Alamat email"
              required
              className="w-full rounded-[12px] bg-[#FDF2F8] p-4 text-[18px] text-[#500724] placeholder:text-[#831843] focus:outline-none focus:ring-2 focus:ring-[#BE185D]"
            />
            {magicState.fieldErrors?.email && (
              <p className="px-1 text-sm text-red-600">
                {magicState.fieldErrors.email[0]}
              </p>
            )}
          </div>

          {magicState.message && (
            <div
              className={`flex items-start gap-2 rounded-[12px] px-4 py-3 text-sm ${
                magicState.success
                  ? "bg-[#FCE7F3] text-[#500724]"
                  : "border border-red-200 bg-red-50 text-red-700"
              }`}
            >
              {magicState.success ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#BE185D]" />
              ) : (
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              )}
              <span>{magicState.message}</span>
            </div>
          )}

          <SubmitButton label="Kirim Magic Link" />

          <button
            type="button"
            onClick={() => setTab("password")}
            className="w-fit cursor-pointer text-[16px] font-normal text-[#BE185D] hover:underline"
          >
            Kembali ke masuk dengan kata sandi
          </button>
        </form>
      )}
    </div>
  );
}
