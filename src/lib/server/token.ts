import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Minimal signed bearer tokens for the demo API: `base64url(payload).signature`.
 * In a real project this would be the auth provider's JWT (Clerk, Cognito, ...).
 */

const SECRET =
  process.env.API_TOKEN_SECRET ??
  process.env.BUILD_TOKEN_SECRET ??
  "dev-only-secret-change-me";
export const TOKEN_TTL_SECONDS = 15 * 60;

type Payload = { sub: string; exp: number };

const sign = (data: string) => createHmac("sha256", SECRET).update(data).digest("base64url");

export function issueToken(sub: string, now = Date.now()) {
  const payload: Payload = { sub, exp: Math.floor(now / 1000) + TOKEN_TTL_SECONDS };
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  return `${body}.${sign(body)}`;
}

export type TokenCheck = { ok: true; sub: string } | { ok: false; reason: "missing" | "invalid" | "expired" };

export function verifyAuthorization(header: string | null, now = Date.now()): TokenCheck {
  const token = header?.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) return { ok: false, reason: "missing" };

  const [body, signature] = token.split(".");
  if (!body || !signature) return { ok: false, reason: "invalid" };

  const expected = Buffer.from(sign(body));
  const received = Buffer.from(signature);
  if (expected.length !== received.length || !timingSafeEqual(expected, received)) {
    return { ok: false, reason: "invalid" };
  }

  try {
    const payload = JSON.parse(Buffer.from(body, "base64url").toString()) as Payload;
    if (payload.exp * 1000 < now) return { ok: false, reason: "expired" };
    return { ok: true, sub: payload.sub };
  } catch {
    return { ok: false, reason: "invalid" };
  }
}
