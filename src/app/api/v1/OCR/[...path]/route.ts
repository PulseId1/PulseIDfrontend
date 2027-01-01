import type { NextRequest } from "next/server";
import { proxyAiRequest } from "@/lib/server/ai-proxy";

const OCR_TIMEOUT_MS = 55_000;

type RouteParams = { params: Promise<{ path: string[] }> };

export async function GET(request: NextRequest, context: RouteParams) {
  const { path } = await context.params;
  return proxyAiRequest(request, "/api/v1/OCR", path, OCR_TIMEOUT_MS);
}

export async function POST(request: NextRequest, context: RouteParams) {
  const { path } = await context.params;
  return proxyAiRequest(request, "/api/v1/OCR", path, OCR_TIMEOUT_MS);
}

export async function PUT(request: NextRequest, context: RouteParams) {
  const { path } = await context.params;
  return proxyAiRequest(request, "/api/v1/OCR", path, OCR_TIMEOUT_MS);
}

export async function DELETE(request: NextRequest, context: RouteParams) {
  const { path } = await context.params;
  return proxyAiRequest(request, "/api/v1/OCR", path, OCR_TIMEOUT_MS);
}
