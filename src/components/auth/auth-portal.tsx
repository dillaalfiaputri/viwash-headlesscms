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
      className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#0f5f52] px-6 py-3.5 text-[18px] font-medium text-white transition-colors hover:bg-[#0c4f44] disabled:cursor-not-allowed disabled:opacity-60"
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
      <h1 className="text-[28px] font-medium leading-normal text-[#10231f] sm:text-[32px]">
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
        className="flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-full border-2 border-[#0f5f52]/20 bg-white px-6 py-3.5 text-center text-[17px] font-medium text-[#10231f] transition-colors hover:border-[#0f5f52]/40 hover:bg-[#f1f7f4] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {oauthLoading ? (
          <Loader2 className="h-5 w-5 animate-spin text-[#0f5f52]" />
        ) : (
          <Github className="h-5 w-5 text-[#10231f]" />
        )}
        <span>Lanjutkan dengan GitHub</span>
      </button>

      <div className="relative py-1">
        <div className="absolute inset-0 flex items-center">
          <span className="w-full border-t border-[#dcebe5]" />
        </div>
        <div className="relative flex justify-center text-xs uppercase tracking-wide">
          <span className="bg-white px-3 text-[#4a625c]">atau</span>
        </div>
      </div>

      {tab === "password" ? (
        <form action={loginAction} className="flex flex-col gap-4">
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
              className="w-full rounded-[12px] bg-[#f1f7f4] p-4 text-[18px] text-[#10231f] placeholder:text-[#4a625c] focus:outline-none focus:ring-2 focus:ring-[#0f5f52]"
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
                className="w-full rounded-[12px] bg-[#f1f7f4] p-4 pr-12 text-[18px] text-[#10231f] placeholder:text-[#4a625c] focus:outline-none focus:ring-2 focus:ring-[#0f5f52]"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={
                  showPassword
                    ? "Sembunyikan kata sandi"
                    : "Tampilkan kata sandi"
                }
                className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer rounded-full p-2 text-[#4a625c] transition-colors hover:bg-[#dcebe5] hover:text-[#10231f]"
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
                  ? "bg-[#c8f7c5] text-[#10231f]"
                  : "border border-red-200 bg-red-50 text-red-700"
              }`}
            >
              {loginState.success ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0f5f52]" />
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
            className="w-fit cursor-pointer text-[16px] font-normal text-[#0f5f52] hover:underline"
          >
            Atau kirim Magic Link ke email
          </button>

          <button
            type="button"
            onClick={() => setMode(mode === "signin" ? "signup" : "signin")}
            className="w-fit cursor-pointer text-[16px] font-normal text-[#0f5f52] hover:underline"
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
              className="w-full rounded-[12px] bg-[#f1f7f4] p-4 text-[18px] text-[#10231f] placeholder:text-[#4a625c] focus:outline-none focus:ring-2 focus:ring-[#0f5f52]"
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
                  ? "bg-[#c8f7c5] text-[#10231f]"
                  : "border border-red-200 bg-red-50 text-red-700"
              }`}
            >
              {magicState.success ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0f5f52]" />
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
            className="w-fit cursor-pointer text-[16px] font-normal text-[#0f5f52] hover:underline"
          >
            Kembali ke masuk dengan kata sandi
          </button>
        </form>
      )}
    </div>
  );
}
