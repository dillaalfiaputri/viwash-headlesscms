import { NextResponse } from "next/server";

export interface ProblemDetails {
  type: string;
  title: string;
  status: number;
  detail: string;
  errors?: Record<string, string[]>;
}

export function corsHeaders(origin?: string | null): HeadersInit {
  const allowed = process.env.ALLOWED_ORIGIN || "*";
  return {
    "Access-Control-Allow-Origin":
      allowed === "*" ? "*" : origin === allowed ? origin : allowed,
    "Access-Control-Allow-Methods": "GET, POST, PATCH, PUT, DELETE, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Access-Control-Max-Age": "86400",
  };
}

export function problemResponse(
  status: number,
  title: string,
  detail: string,
  errors?: Record<string, string[]>,
  origin?: string | null
) {
  const body: ProblemDetails = {
    type: `https://httpstatuses.com/${status}`,
    title,
    status,
    detail,
    ...(errors ? { errors } : {}),
  };

  return NextResponse.json(body, {
    status,
    headers: {
      "Content-Type": "application/problem+json",
      ...corsHeaders(origin),
    },
  });
}
