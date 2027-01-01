/**
 * Server-side proxy helper for long-running AI & OCR endpoints.
 *
 * Replaces implicit Next.js rewrite proxying (which throws raw `Error: socket hang up / ECONNRESET`
 * after ~30s and renders `/_error` when Cloud Run AI upstream hangs or returns 503).
 *
 * Guarantees:
 * - Preserves Authorization, lang, Content-Type (including multipart boundaries), and query params.
 * - Uses explicit AbortSignal timeout and returns structured JSON 504/503 responses instead of socket resets.
 * - Never logs tokens, headers, or patient PHI.
 */

const DEFAULT_BACKEND_BASE = "https://pulseid-api-566271518532.europe-west1.run.app";

function getBackendBaseUrl(): string {
  const configured = process.env.NEXT_PUBLIC_API_BASE_URL?.trim();
  return (configured || DEFAULT_BACKEND_BASE).replace(/\/+$/, "");
}

function isArabicRequest(request: Request): boolean {
  const langHeader = request.headers.get("lang")?.trim().toLowerCase();
  if (langHeader?.startsWith("ar")) return true;
  const acceptLang = request.headers.get("accept-language")?.trim().toLowerCase();
  return Boolean(acceptLang?.startsWith("ar"));
}

function isTimeoutError(err: unknown): boolean {
  if (!err || typeof err !== "object") return false;
  const name = "name" in err ? String((err as { name?: unknown }).name) : "";
  const code = "code" in err ? String((err as { code?: unknown }).code) : "";
  return (
    name === "TimeoutError" ||
    name === "AbortError" ||
    code === "UND_ERR_CONNECT_TIMEOUT" ||
    code === "UND_ERR_HEADERS_TIMEOUT" ||
    code === "UND_ERR_BODY_TIMEOUT"
  );
}

export async function proxyAiRequest(
  request: Request,
  upstreamPrefix: "/api/v1/AIAssistant" | "/api/v1/OCR" | "/api/AIAssistant" | "/api/OCR",
  pathSegments: string[],
  timeoutMs: number,
): Promise<Response> {
  const incomingUrl = new URL(request.url);
  const safePath = pathSegments
    .filter((segment) => segment.length > 0 && segment !== "." && segment !== "..")
    .map((segment) => encodeURIComponent(segment))
    .join("/");
  const upstreamUrl = `${getBackendBaseUrl()}${upstreamPrefix}${safePath ? `/${safePath}` : ""}${incomingUrl.search}`;

  const forwardHeaders = new Headers();
  const authHeader = request.headers.get("authorization");
  if (authHeader) forwardHeaders.set("authorization", authHeader);
  const langHeader = request.headers.get("lang");
  if (langHeader) forwardHeaders.set("lang", langHeader);
  const contentType = request.headers.get("content-type");
  if (contentType) forwardHeaders.set("content-type", contentType);
  const accept = request.headers.get("accept");
  if (accept) forwardHeaders.set("accept", accept);

  const method = request.method.toUpperCase();
  const hasBody = method !== "GET" && method !== "HEAD";
  const bodyBuffer = hasBody ? await request.arrayBuffer() : undefined;

  const isAr = isArabicRequest(request);

  try {
    const upstreamResponse = await fetch(upstreamUrl, {
      method,
      headers: forwardHeaders,
      body: bodyBuffer && bodyBuffer.byteLength > 0 ? bodyBuffer : undefined,
      cache: "no-store",
      signal: AbortSignal.timeout(timeoutMs),
    });

    const responseText = await upstreamResponse.text();
    const responseHeaders = new Headers();
    const upstreamType = upstreamResponse.headers.get("content-type");
    responseHeaders.set(
      "content-type",
      upstreamType || "application/json; charset=utf-8",
    );
    responseHeaders.set("cache-control", "no-store");

    return new Response(responseText, {
      status: upstreamResponse.status,
      headers: responseHeaders,
    });
  } catch (err) {
    const timedOut = isTimeoutError(err);
    const status = timedOut ? 504 : 503;
    const message = timedOut
      ? isAr
        ? "انتهت مهلة الاتصال بخدمة الذكاء الاصطناعي من الخادم. يرجى المحاولة مرة أخرى بعد قليل."
        : "The AI service timed out before responding. Please try again shortly."
      : isAr
        ? "خدمة الذكاء الاصطناعي غير متاحة حاليًا من الخادم الخلفي. يرجى المحاولة لاحقًا."
        : "The AI service is temporarily unavailable upstream. Please try again later.";

    return new Response(
      JSON.stringify({
        code: status,
        message,
        error: timedOut ? "UPSTREAM_TIMEOUT" : "UPSTREAM_UNAVAILABLE",
      }),
      {
        status,
        headers: {
          "content-type": "application/json; charset=utf-8",
          "cache-control": "no-store",
        },
      },
    );
  }
}
