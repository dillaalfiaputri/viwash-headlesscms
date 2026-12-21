import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { authCallbackQuerySchema } from "@/lib/validations/auth";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const parsed = authCallbackQuerySchema.safeParse({
    code: searchParams.get("code"),
    next: searchParams.get("next") ?? undefined,
  });

  if (parsed.success) {
    const { code, next } = parsed.data;
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      const forwardedHost = request.headers.get("x-forwarded-host");
      const isLocal = process.env.NODE_ENV === "development";
      if (isLocal) {
        return NextResponse.redirect(`${origin}${next}`);
      } else if (forwardedHost) {
        return NextResponse.redirect(`https://${forwardedHost}${next}`);
      }
      return NextResponse.redirect(`${origin}${next}`);
    }
  }

  return NextResponse.redirect(
    `${origin}/login?error=Gagal+memverifikasi+sesi+autentikasi`
  );
}
