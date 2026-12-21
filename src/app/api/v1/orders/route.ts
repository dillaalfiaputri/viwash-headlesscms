import { NextRequest, NextResponse } from "next/server";
import { authenticateBearer } from "@/lib/supabase/api-auth";
import { corsHeaders, problemResponse } from "@/lib/api-error";
import {
  createOrderSchema,
  orderApiFilterQuerySchema,
} from "@/lib/validations/order";
import { generateOrderCode } from "@/lib/utils";

const PAGE_SIZE = 10;

export async function OPTIONS(request: NextRequest) {
  return new NextResponse(null, {
    status: 204,
    headers: corsHeaders(request.headers.get("origin")),
  });
}

export async function GET(request: NextRequest) {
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

  const { searchParams } = request.nextUrl;
  const queryParsed = orderApiFilterQuerySchema.safeParse({
    search: searchParams.get("search") ?? undefined,
    status: searchParams.get("status")?.trim() ?? undefined,
    page: searchParams.get("page") ?? undefined,
  });

  if (!queryParsed.success) {
    return problemResponse(
      422,
      "Unprocessable Entity",
      "Parameter query daftar pesanan tidak valid.",
      queryParsed.error.flatten().fieldErrors,
      origin
    );
  }

  const { search, status, page } = queryParsed.data;
  const from = (page - 1) * PAGE_SIZE;
  const to = from + PAGE_SIZE - 1;

  let query = auth.supabase
    .from("orders")
    .select(
      "id, order_code, customer_id, service_id, weight_or_qty, total_price, status, notes, due_at, created_at, updated_at, service:services(id, name, unit, price)",
      { count: "exact" }
    )
    .order("created_at", { ascending: false })
    .range(from, to);

  if (auth.role !== "admin") {
    query = query.eq("customer_id", auth.userId);
  }

  if (status && status !== "all") {
    query = query.eq("status", status);
  }

  if (search) {
    query = query.ilike("order_code", `%${search}%`);
  }

  const { data, error, count } = await query;

  if (error) {
    return problemResponse(
      500,
      "Internal Server Error",
      "Gagal mengambil daftar pesanan.",
      undefined,
      origin
    );
  }

  return NextResponse.json(
    {
      data: data ?? [],
      meta: {
        page,
        page_size: PAGE_SIZE,
        total: count ?? 0,
        total_pages: Math.ceil((count ?? 0) / PAGE_SIZE),
      },
    },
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

  const parsed = createOrderSchema.safeParse(body);
  if (!parsed.success) {
    return problemResponse(
      422,
      "Unprocessable Entity",
      "Validasi payload pesanan gagal.",
      parsed.error.flatten().fieldErrors,
      origin
    );
  }

  const { data: service, error: serviceErr } = await auth.supabase
    .from("services")
    .select("id, price, duration_hours")
    .eq("id", parsed.data.service_id)
    .single();

  if (serviceErr || !service) {
    return problemResponse(
      404,
      "Not Found",
      "Layanan laundry tidak ditemukan.",
      undefined,
      origin
    );
  }

  const totalPrice = Math.round(service.price * parsed.data.weight_or_qty);
  const dueAt = new Date(
    Date.now() + service.duration_hours * 60 * 60 * 1000
  ).toISOString();

  const { data: order, error: insertErr } = await auth.supabase
    .from("orders")
    .insert({
      order_code: generateOrderCode(),
      customer_id: auth.userId,
      service_id: service.id,
      weight_or_qty: parsed.data.weight_or_qty,
      total_price: totalPrice,
      status: "antri",
      notes: parsed.data.notes,
      due_at: dueAt,
    })
    .select()
    .single();

  if (insertErr || !order) {
    return problemResponse(
      500,
      "Internal Server Error",
      "Gagal membuat pesanan.",
      undefined,
      origin
    );
  }

  return NextResponse.json(
    { data: order },
    { status: 201, headers: corsHeaders(origin) }
  );
}
