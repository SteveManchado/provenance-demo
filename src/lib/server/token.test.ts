/** @jest-environment node */
import { issueToken, TOKEN_TTL_SECONDS, verifyAuthorization } from "./token";

describe("bearer tokens", () => {
  const now = Date.UTC(2026, 11, 17, 12);

  it("accepts a fresh token", () => {
    const token = issueToken("demo:web", now);
    expect(verifyAuthorization(`Bearer ${token}`, now)).toEqual({ ok: true, sub: "demo:web" });
  });

  it("rejects a missing header", () => {
    expect(verifyAuthorization(null, now)).toEqual({ ok: false, reason: "missing" });
  });

  it("rejects a tampered token", () => {
    const [body, sig] = issueToken("demo:web", now).split(".");
    const forged = Buffer.from(JSON.stringify({ sub: "admin", exp: 9999999999 })).toString("base64url");
    expect(verifyAuthorization(`Bearer ${forged}.${sig}`, now).ok).toBe(false);
    expect(verifyAuthorization(`Bearer ${body}.x${sig.slice(1)}`, now).ok).toBe(false);
  });

  it("rejects an expired token", () => {
    const token = issueToken("demo:web", now);
    const later = now + (TOKEN_TTL_SECONDS + 1) * 1000;
    expect(verifyAuthorization(`Bearer ${token}`, later)).toEqual({ ok: false, reason: "expired" });
  });
});
