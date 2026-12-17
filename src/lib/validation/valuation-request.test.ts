/** @jest-environment node */
import { valuationRequestSchema } from "./valuation-request";

const valid = { artworkId: "aw-0042", name: "Ada Moreau", email: "ada@example.com", purpose: "insurance", consent: true };

describe("valuation request schema", () => {
  it("accepts a complete request", () => {
    expect(valuationRequestSchema.safeParse(valid).success).toBe(true);
  });

  it.each([
    ["email", { email: "not-an-email" }],
    ["purpose", { purpose: "speculation" }],
    ["consent", { consent: false }],
    ["artworkId", { artworkId: "../etc/passwd" }],
  ])("rejects an invalid %s", (field, patch) => {
    const result = valuationRequestSchema.safeParse({ ...valid, ...patch });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0].path[0]).toBe(field);
  });
});
