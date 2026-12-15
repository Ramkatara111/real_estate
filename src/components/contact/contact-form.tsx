"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { Loader2, CheckCircle2 } from "lucide-react";
import { submitContactAction } from "@/app/actions/leads";
import type { ActionState } from "@/app/actions/auth";

const initialState: ActionState = { ok: false };

export function ContactForm() {
  const [state, formAction] = useActionState(submitContactAction, initialState);
  const inputClass =
    "h-11 w-full rounded-lg border border-border bg-white px-3 text-sm outline-none focus:border-navy/40 focus:ring-2 focus:ring-ring/40";

  return (
    <form action={formAction} className="space-y-4">
      <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          Leave this field empty
          <input type="text" name="company_website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      {state.ok ? (
        <div className="flex items-start gap-2 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-800">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          <span>{state.message}</span>
        </div>
      ) : null}
      {state.ok === false && state.message ? (
        <p className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
          {state.message}
        </p>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-name" className="mb-1.5 block text-sm font-medium text-navy">
            Full name
          </label>
          <input id="contact-name" name="name" autoComplete="name" required className={inputClass} />
          {state.fieldErrors?.name ? (
            <p className="mt-1 text-xs text-destructive">{state.fieldErrors.name}</p>
          ) : null}
        </div>
        <div>
          <label htmlFor="contact-phone" className="mb-1.5 block text-sm font-medium text-navy">
            Phone number
          </label>
          <input
            id="contact-phone"
            name="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            required
            className={inputClass}
          />
          {state.fieldErrors?.phone ? (
            <p className="mt-1 text-xs text-destructive">{state.fieldErrors.phone}</p>
          ) : null}
        </div>
      </div>

      <div>
        <label htmlFor="contact-email" className="mb-1.5 block text-sm font-medium text-navy">
          Email
        </label>
        <input id="contact-email" name="email" type="email" inputMode="email" autoComplete="email" className={inputClass} />
        {state.fieldErrors?.email ? (
          <p className="mt-1 text-xs text-destructive">{state.fieldErrors.email}</p>
        ) : null}
      </div>

      <div>
        <label htmlFor="contact-subject" className="mb-1.5 block text-sm font-medium text-navy">
          I am looking to
        </label>
        <select id="contact-subject" name="subject" className={inputClass}>
          <option value="Buy a property">Buy a property</option>
          <option value="Rent a property">Rent a property</option>
          <option value="Lease commercial space">Lease commercial space</option>
          <option value="List my property">List my property</option>
          <option value="Builder / project inquiry">Builder or project inquiry</option>
        </select>
      </div>

      <div>
        <label htmlFor="contact-message" className="mb-1.5 block text-sm font-medium text-navy">
          Your requirement
        </label>
        <textarea
          id="contact-message"
          name="message"
          rows={5}
          required
          placeholder="Budget, preferred locality, configuration and when you want to move."
          className="w-full rounded-lg border border-border bg-white px-3 py-2 text-sm outline-none focus:border-navy/40 focus:ring-2 focus:ring-ring/40"
        />
        {state.fieldErrors?.message ? (
          <p className="mt-1 text-xs text-destructive">{state.fieldErrors.message}</p>
        ) : null}
      </div>

      <SubmitButton />
    </form>
  );
}

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-navy text-sm font-semibold text-white transition-colors hover:bg-navy-soft disabled:opacity-70"
    >
      {pending ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : null}
      {pending ? "Sending…" : "Send enquiry"}
    </button>
  );
}
