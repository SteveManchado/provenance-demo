"use server";

import { getArtwork } from "@/lib/data/query";
import { valuationRequestSchema } from "@/lib/validation/valuation-request";

export type ValuationRequestResult =
  | { ok: true; reference: string }
  | { ok: false; fieldErrors?: Record<string, string[]>; message?: string };

/**
 * Server Actions are public POST endpoints, so the input is validated again here
 * with the same schema the form uses. A real app would also check the session.
 */
export async function requestValuation(input: unknown): Promise<ValuationRequestResult> {
  const parsed = valuationRequestSchema.safeParse(input);
  if (!parsed.success) {
    const fieldErrors: Record<string, string[]> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      (fieldErrors[key] ??= []).push(issue.message);
    }
    return { ok: false, fieldErrors };
  }

  if (!getArtwork(parsed.data.artworkId)) {
    return { ok: false, message: "This artwork no longer exists." };
  }

  // Demo only: nothing is stored or sent.
  await new Promise((resolve) => setTimeout(resolve, 600));
  return { ok: true, reference: `VR-${parsed.data.artworkId.slice(3)}-${crypto.randomUUID().slice(0, 6).toUpperCase()}` };
}
