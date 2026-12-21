import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { authenticateBearer } from "@/lib/supabase/api-auth";
import { corsHeaders, problemResponse } from "@/lib/api-error";
import { createServiceSchema } from "@/lib/validations/service";

export async function OPTIONS(request: NextRequest) {
  return new NextResponse(null, {
    status: 204,
    headers: corsHeaders(request.headers.get("origin")),
  });
}

export async function GET(request: NextRequest) {
  const origin = request.headers.get("origin");
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("services")
    .select("*")
    .eq("is_active", true)
    .order("price", { ascending: true });

  if (error) {
    return problemResponse(
      500,
      "Internal Server Error",
      "Gagal memuat katalog layanan.",
      undefined,
      origin
    );
  }

  return NextResponse.json(
    { data: data ?? [] },
    { status: 200, headers: corsHeaders(origin) }
  );
}

export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");
  const auth = await authenticateBearer(request);
  if (!auth) {
    return problemResponse(
      401,
      "Unauthorized",
      "Header Authorization: Bearer <jwt> wajib disertakan dan valid.",
      undefined,
      origin
    );
  }

  if (auth.role !== "admin") {
    return problemResponse(
      403,
      "Forbidden",
      "Hanya admin yang dapat menambah layanan baru.",
      undefined,
      origin
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return problemResponse(
      400,
      "Bad Request",
      "Body JSON tidak valid.",
      undefined,
      origin
    );
  }

  const parsed = createServiceSchema.safeParse(body);
  if (!parsed.success) {
    return problemResponse(
      422,
      "Unprocessable Entity",
      "Validasi payload layanan gagal.",
      parsed.error.flatten().fieldErrors,
      origin
    );
  }

  const { data, error } = await auth.supabase
    .from("services")
    .insert({
      name: parsed.data.name,
      description: parsed.data.description ?? null,
      unit: parsed.data.unit,
      price: parsed.data.price,
      duration_hours: parsed.data.duration_hours,
    })
    .select()
    .single();

  if (error || !data) {
    return problemResponse(
      500,
      "Internal Server Error",
      "Gagal membuat layanan baru.",
      undefined,
      origin
    );
  }

  return NextResponse.json(
    { data },
    { status: 201, headers: corsHeaders(origin) }
  );
}
