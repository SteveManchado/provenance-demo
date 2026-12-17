import { z } from "zod";

/** One schema, used by the form on the client and re-checked by the Server Action. */
export const valuationRequestSchema = z.object({
  artworkId: z.string().regex(/^aw-\d{4}$/),
  name: z.string().trim().min(2, "Enter your name.").max(80),
  email: z.email("Enter a valid email address."),
  purpose: z.enum(["insurance", "sale", "collateral", "estate"], { message: "Choose a purpose." }),
  notes: z.string().trim().max(500, "Keep notes under 500 characters.").optional(),
  consent: z.literal(true, { message: "Please confirm to continue." }),
});

export type ValuationRequest = z.infer<typeof valuationRequestSchema>;

export const PURPOSE_LABELS: Record<ValuationRequest["purpose"], string> = {
  insurance: "Insurance",
  sale: "Planning a sale",
  collateral: "Loan collateral",
  estate: "Estate planning",
};
