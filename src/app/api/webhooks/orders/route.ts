import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  const webhookSecret = process.env.WEBHOOK_SECRET;
  const incomingSecret = request.headers.get("x-viwash-secret");

  if (!webhookSecret || incomingSecret !== webhookSecret) {
    return NextResponse.json({ error: "Invalid webhook secret" }, { status: 401 });
  }

  try {
    const payload = await request.json();
    return NextResponse.json({
      received: true,
      event: payload?.type ?? "unknown",
      table: payload?.table ?? "unknown",
      receivedAt: new Date().toISOString(),
    });
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }
}
