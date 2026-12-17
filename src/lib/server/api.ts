import "server-only";
import { verifyAuthorization } from "./token";

/**
 * Shared guard for the demo REST API: bearer token, a small in-memory rate
 * limit and artificial latency so loading states are visible.
 * The in-memory limiter is per instance; production would use Redis or the WAF.
 */

const WINDOW_MS = 10_000;
const MAX_REQUESTS = 40;
const hits = new Map<string, number[]>();

export function jsonError(status: number, code: string, message: string, headers?: HeadersInit) {
  return Response.json({ error: { code, message } }, { status, headers });
}

export async function guard(request: Request): Promise<Response | null> {
  const auth = verifyAuthorization(request.headers.get("authorization"));
  if (!auth.ok) {
    return jsonError(401, `token_${auth.reason}`, "A valid bearer token is required.", {
      "WWW-Authenticate": 'Bearer realm="demo"',
    });
  }

  const now = Date.now();
  const recent = (hits.get(auth.sub) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= MAX_REQUESTS) {
    const retryAfter = Math.ceil((WINDOW_MS - (now - recent[0])) / 1000);
    return jsonError(429, "rate_limited", "Too many requests.", { "Retry-After": String(retryAfter) });
  }
  recent.push(now);
  hits.set(auth.sub, recent);

  await new Promise((resolve) => setTimeout(resolve, 250 + Math.random() * 250));
  return null;
}
