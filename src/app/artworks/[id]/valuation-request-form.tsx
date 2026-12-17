"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { PURPOSE_LABELS, valuationRequestSchema, type ValuationRequest } from "@/lib/validation/valuation-request";
import { requestValuation } from "./actions";

const field = "rounded-lg border border-line bg-canvas px-3 py-2 aria-[invalid=true]:border-negative";

export function ValuationRequestForm({ artworkId }: { artworkId: string }) {
  const [reference, setReference] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ValuationRequest>({
    resolver: zodResolver(valuationRequestSchema),
    defaultValues: { artworkId, name: "", email: "", notes: "" },
  });

  const onSubmit = handleSubmit(async (values) => {
    const result = await requestValuation(values);
    if (result.ok) {
      setReference(result.reference);
      reset();
      return;
    }
    for (const [name, messages] of Object.entries(result.fieldErrors ?? {})) {
      setError(name as keyof ValuationRequest, { message: messages[0] });
    }
    if (result.message) setError("root", { message: result.message });
  });

  if (reference) {
    return (
      <div role="status" className="rounded-card border border-positive/30 bg-positive/5 p-5">
        <p className="font-medium">Request received.</p>
        <p className="mt-1 text-sm text-muted">
          Reference <span className="font-mono text-ink">{reference}</span>. This is a demo, so nothing was sent.
        </p>
        <button type="button" onClick={() => setReference(null)} className="mt-3 text-sm text-accent underline">
          Send another request
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <input type="hidden" {...register("artworkId")} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Name" error={errors.name?.message} id="vr-name">
          <input id="vr-name" autoComplete="name" className={field} aria-invalid={!!errors.name} aria-describedby="vr-name-error" {...register("name")} />
        </Field>
        <Field label="Email" error={errors.email?.message} id="vr-email">
          <input id="vr-email" type="email" autoComplete="email" className={field} aria-invalid={!!errors.email} aria-describedby="vr-email-error" {...register("email")} />
        </Field>
      </div>
      <Field label="Purpose" error={errors.purpose?.message} id="vr-purpose">
        <select id="vr-purpose" className={field} aria-invalid={!!errors.purpose} aria-describedby="vr-purpose-error" defaultValue="" {...register("purpose")}>
          <option value="" disabled>
            Choose one
          </option>
          {Object.entries(PURPOSE_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Notes (optional)" error={errors.notes?.message} id="vr-notes">
        <textarea id="vr-notes" rows={3} className={field} aria-invalid={!!errors.notes} aria-describedby="vr-notes-error" {...register("notes")} />
      </Field>
      <div>
        <label className="flex items-start gap-2 text-sm">
          <input type="checkbox" className="mt-1" aria-invalid={!!errors.consent} aria-describedby="vr-consent-error" {...register("consent")} />
          <span>I understand an appraiser may contact me about this work.</span>
        </label>
        <FieldError id="vr-consent-error" message={errors.consent?.message} />
      </div>
      {errors.root && (
        <p role="alert" className="text-sm text-negative">
          {errors.root.message}
        </p>
      )}
      <button type="submit" disabled={isSubmitting} className="rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-canvas hover:bg-accent disabled:opacity-60">
        {isSubmitting ? "Sending…" : "Request a full valuation"}
      </button>
    </form>
  );
}

function Field({ label, error, id, children }: { label: string; error?: string; id: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1 text-sm">
      <label htmlFor={id} className="text-muted">
        {label}
      </label>
      {children}
      <FieldError id={`${id}-error`} message={error} />
    </div>
  );
}

function FieldError({ id, message }: { id: string; message?: string }) {
  return (
    <p id={id} className="min-h-4 text-xs text-negative">
      {message}
    </p>
  );
}
