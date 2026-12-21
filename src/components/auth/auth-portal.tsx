"use client";

import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";
import { Github, Mail, KeyRound, Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import {
  signInWithEmail,
  signUpWithEmail,
  sendMagicLink,
} from "@/actions/auth";
import { initialActionState } from "@/lib/action-state";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

function SubmitButton({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" className="w-full" disabled={pending}>
      {pending ? (
        <>
          <Loader2 className="h-4 w-4 animate-spin" />
          Memproses...
        </>
      ) : (
        label
      )}
    </Button>
  );
}

export function AuthPortal() {
  const [tab, setTab] = useState<"password" | "magic">("password");
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [oauthLoading, setOauthLoading] = useState(false);

  const [loginState, loginAction] = useActionState(
    mode === "signin" ? signInWithEmail : signUpWithEmail,
    initialActionState
  );
  const [magicState, magicAction] = useActionState(
    sendMagicLink,
    initialActionState
  );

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
    <Card>
      <CardContent className="space-y-5 pt-6">
        {/* Atas: 1-Click GitHub OAuth */}
        <Button
          type="button"
          variant="outline"
          className="w-full"
          onClick={handleGitHubLogin}
          disabled={oauthLoading}
        >
          {oauthLoading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Github className="h-4 w-4" />
          )}
          Lanjutkan dengan GitHub
        </Button>

        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t border-border" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-card px-2 text-muted-foreground">atau</span>
          </div>
        </div>

        {/* Bawah: Tab Email & Password vs Magic Link */}
        <div className="grid grid-cols-2 rounded-lg bg-muted p-1">
          <button
            type="button"
            onClick={() => setTab("password")}
            className={`inline-flex items-center justify-center gap-1.5 rounded-md py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              tab === "password"
                ? "bg-card text-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <KeyRound className="h-3.5 w-3.5" />
            Email &amp; Sandi
          </button>
          <button
            type="button"
            onClick={() => setTab("magic")}
            className={`inline-flex items-center justify-center gap-1.5 rounded-md py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              tab === "magic"
                ? "bg-card text-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Mail className="h-3.5 w-3.5" />
            Magic Link
          </button>
        </div>

        {tab === "password" ? (
          <form action={loginAction} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                name="email"
                type="email"
                placeholder="kasir@viwash.id"
                required
              />
              {loginState.fieldErrors?.email && (
                <p className="text-xs text-destructive">
                  {loginState.fieldErrors.email[0]}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="password">Kata Sandi</Label>
              <Input
                id="password"
                name="password"
                type="password"
                placeholder="Minimal 6 karakter"
                required
              />
              {loginState.fieldErrors?.password && (
                <p className="text-xs text-destructive">
                  {loginState.fieldErrors.password[0]}
                </p>
              )}
            </div>

            {loginState.message && (
              <p
                className={`rounded-md px-3 py-2 text-xs ${
                  loginState.success
                    ? "bg-emerald-50 text-emerald-800"
                    : "bg-red-50 text-red-700"
                }`}
              >
                {loginState.message}
              </p>
            )}

            <SubmitButton
              label={mode === "signin" ? "Masuk" : "Daftar Akun Baru"}
            />

            <p className="text-center text-xs text-muted-foreground">
              {mode === "signin" ? "Belum punya akun?" : "Sudah punya akun?"}{" "}
              <button
                type="button"
                onClick={() =>
                  setMode(mode === "signin" ? "signup" : "signin")
                }
                className="font-medium text-primary hover:underline cursor-pointer"
              >
                {mode === "signin" ? "Daftar" : "Masuk"}
              </button>
            </p>
          </form>
        ) : (
          <form action={magicAction} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="magic-email">Email</Label>
              <Input
                id="magic-email"
                name="email"
                type="email"
                placeholder="nama@email.com"
                required
              />
              {magicState.fieldErrors?.email && (
                <p className="text-xs text-destructive">
                  {magicState.fieldErrors.email[0]}
                </p>
              )}
            </div>

            {magicState.message && (
              <p
                className={`rounded-md px-3 py-2 text-xs ${
                  magicState.success
                    ? "bg-emerald-50 text-emerald-800"
                    : "bg-red-50 text-red-700"
                }`}
              >
                {magicState.message}
              </p>
            )}

            <SubmitButton label="Kirim Magic Link" />
          </form>
        )}
      </CardContent>
    </Card>
  );
}
