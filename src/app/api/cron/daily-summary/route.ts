import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { getServerEnv } from "@/lib/validations/env";

export async function GET(request: NextRequest) {
  const authHeader = request.headers.get("authorization");
  const cronSecret = process.env.CRON_SECRET;

  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const env = getServerEnv();
    const supabaseKey =
      env.SUPABASE_SERVICE_ROLE_KEY || env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    const supabase = createClient(env.NEXT_PUBLIC_SUPABASE_URL, supabaseKey);

    const { data: orders, error } = await supabase
      .from("orders")
      .select("status, total_price");

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const totalOrders = orders?.length ?? 0;
    const totalRevenue = (orders ?? []).reduce(
      (sum, o) => sum + (o.total_price || 0),
      0
    );

    return NextResponse.json({
      ok: true,
      generatedAt: new Date().toISOString(),
      totalOrders,
      totalRevenue,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Cron failed" },
      { status: 500 }
    );
  }
}
