import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { NextRequest } from "next/server";
import { z } from "zod";
import type { UserRole } from "@/types/database";
import { getPublicEnv } from "@/lib/validations/env";

const bearerHeaderSchema = z
  .string()
  .regex(/^Bearer\s+\S+$/i, "Format Authorization header harus Bearer <token>.")
  .transform((val) => val.replace(/^Bearer\s+/i, "").trim());

export interface ApiAuthContext {
  userId: string;
  role: UserRole;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  supabase: SupabaseClient<any, "public", any>;
}

export async function authenticateBearer(
  request: NextRequest
): Promise<ApiAuthContext | null> {
  const parsedHeader = bearerHeaderSchema.safeParse(
    request.headers.get("authorization")
  );
  if (!parsedHeader.success) {
    return null;
  }

  const token = parsedHeader.data;
  const env = getPublicEnv();

  const supabase = createClient(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      global: {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    }
  );

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser(token);

  if (error || !user) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  return {
    userId: user.id,
    role: (profile?.role as UserRole) ?? "member",
    supabase,
  };
}
