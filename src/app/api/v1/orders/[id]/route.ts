import { NextRequest, NextResponse } from "next/server";
import { authenticateBearer } from "@/lib/supabase/api-auth";
import { corsHeaders, problemResponse } from "@/lib/api-error";
import {
  orderIdSchema,
  updateOrderStatusSchema,
} from "@/lib/validations/order";

export async function OPTIONS(request: NextRequest) {
  return new NextResponse(null, {
    status: 204,
    headers: corsHeaders(request.headers.get("origin")),
  });
}

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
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

  const { id } = await context.params;
  const idParsed = orderIdSchema.safeParse(id);
  if (!idParsed.success) {
    return problemResponse(
      400,
      "Bad Request",
      "Format ID pesanan tidak valid (harus UUID).",
      { id: idParsed.error.flatten().formErrors },
      origin
    );
  }

  const { data: order, error } = await auth.supabase
    .from("orders")
    .select(
      "id, order_code, customer_id, service_id, weight_or_qty, total_price, status, notes, due_at, created_at, updated_at, service:services(id, name, unit, price)"
    )
    .eq("id", idParsed.data)
    .single();

  if (error || !order) {
    return problemResponse(
      404,
      "Not Found",
      "Pesanan tidak ditemukan.",
      undefined,
      origin
    );
  }

  if (auth.role !== "admin" && order.customer_id !== auth.userId) {
    return problemResponse(
      403,
      "Forbidden",
      "Anda tidak memiliki akses ke pesanan ini.",
      undefined,
      origin
    );
  }

  return NextResponse.json(
    { data: order },
    { status: 200, headers: corsHeaders(origin) }
  );
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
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
      "Hanya admin yang dapat memperbarui status pesanan.",
      undefined,
      origin
    );
  }

  const { id } = await context.params;
  const idParsed = orderIdSchema.safeParse(id);
  if (!idParsed.success) {
    return problemResponse(
      400,
      "Bad Request",
      "Format ID pesanan tidak valid (harus UUID).",
      { id: idParsed.error.flatten().formErrors },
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

  const parsed = updateOrderStatusSchema.safeParse(body);
  if (!parsed.success) {
    return problemResponse(
      422,
      "Unprocessable Entity",
      "Validasi status pesanan gagal.",
      parsed.error.flatten().fieldErrors,
      origin
    );
  }

  const { data: updated, error } = await auth.supabase
    .from("orders")
    .update({
      status: parsed.data.status,
      ...(parsed.data.notes !== undefined ? { notes: parsed.data.notes } : {}),
    })
    .eq("id", idParsed.data)
    .select()
    .single();

  if (error || !updated) {
    return problemResponse(
      404,
      "Not Found",
      "Pesanan tidak ditemukan atau Anda tidak berwenang mengubahnya.",
      undefined,
      origin
    );
  }

  return NextResponse.json(
    { data: updated },
    { status: 200, headers: corsHeaders(origin) }
  );
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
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
      "Hanya admin yang dapat menghapus pesanan.",
      undefined,
      origin
    );
  }

  const { id } = await context.params;
  const idParsed = orderIdSchema.safeParse(id);
  if (!idParsed.success) {
    return problemResponse(
      400,
      "Bad Request",
      "Format ID pesanan tidak valid (harus UUID).",
      { id: idParsed.error.flatten().formErrors },
      origin
    );
  }

  const { error } = await auth.supabase
    .from("orders")
    .delete()
    .eq("id", idParsed.data);

  if (error) {
    return problemResponse(
      404,
      "Not Found",
      "Pesanan tidak ditemukan.",
      undefined,
      origin
    );
  }

  return new NextResponse(null, {
    status: 204,
    headers: corsHeaders(origin),
  });
}
