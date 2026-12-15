"use client";

import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";
import { toast } from "sonner";
import { Loader2, MessageCircle, PhoneCall, CalendarCheck, CheckCircle2 } from "lucide-react";
import { submitEnquiryAction } from "@/app/actions/leads";
import type { ActionState } from "@/app/actions/auth";

const initialState: ActionState = { ok: false };

export function EnquiryForm({
  propertyId,
  propertyTitle,
  whatsapp = "",
  showIntent = true,
  showSiteVisit = true,
  submitLabel = "Request a call back",
}: {
  propertyId?: string;
  propertyTitle?: string;
  whatsapp?: string;
  showIntent?: boolean;
  showSiteVisit?: boolean;
  submitLabel?: string;
}) {
  const [state, formAction] = useActionState(submitEnquiryAction, initialState);
  const [intent, setIntent] = useState("buy");
  const [requestType, setRequestType] = useState("call-back");
  const [siteVisit, setSiteVisit] = useState(false);

  function handleSubmit(formData: FormData) {
    formData.set("request", siteVisit ? "site-visit" : requestType);
    return formAction(formData);
  }

  return (
    <form action={handleSubmit} className="space-y-4">
      <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          Leave this field empty
          <input type="text" name="company_website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <input type="hidden" name="propertyId" value={propertyId ?? ""} />
      <input type="hidden" name="request" value={siteVisit ? "site-visit" : requestType} />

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

      <div>
        <label htmlFor="enquiry-name" className="mb-1.5 block text-sm font-medium text-navy">
          Full name
        </label>
        <input
          id="enquiry-name"
          name="name"
          required
          autoComplete="name"
          placeholder="Your name"
          className="h-11 w-full rounded-lg border border-border bg-white px-3 text-sm outline-none focus:border-navy/40 focus:ring-2 focus:ring-ring/40"
        />
        {state.fieldErrors?.name ? (
          <p className="mt-1 text-xs text-destructive">{state.fieldErrors.name}</p>
        ) : null}
      </div>

      <div>
        <label htmlFor="enquiry-phone" className="mb-1.5 block text-sm font-medium text-navy">
          Phone number
        </label>
        <input
          id="enquiry-phone"
          name="phone"
          type="tel"
          inputMode="tel"
          required
          autoComplete="tel"
          placeholder="+91 98xxx xxxxx"
          className="h-11 w-full rounded-lg border border-border bg-white px-3 text-sm outline-none focus:border-navy/40 focus:ring-2 focus:ring-ring/40"
        />
        {state.fieldErrors?.phone ? (
          <p className="mt-1 text-xs text-destructive">{state.fieldErrors.phone}</p>
        ) : null}
      </div>

      <div>
        <label htmlFor="enquiry-email" className="mb-1.5 block text-sm font-medium text-navy">
          Email
        </label>
        <input
          id="enquiry-email"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder="you@email.com"
          className="h-11 w-full rounded-lg border border-border bg-white px-3 text-sm outline-none focus:border-navy/40 focus:ring-2 focus:ring-ring/40"
        />
        {state.fieldErrors?.email ? (
          <p className="mt-1 text-xs text-destructive">{state.fieldErrors.email}</p>
        ) : null}
      </div>

      {showIntent ? (
        <div>
          <span className="mb-1.5 block text-sm font-medium text-navy">You are looking to</span>
          <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Transaction preference">
            {[
              { value: "buy", label: "Buy" },
              { value: "rent", label: "Rent" },
              { value: "lease", label: "Lease" },
              { value: "unknown", label: "Not sure" },
            ].map((option) => (
              <label
                key={option.value}
                className={`flex cursor-pointer items-center justify-center rounded-lg border px-3 py-2 text-sm font-medium transition-colors ${
                  intent === option.value && !siteVisit
                    ? "border-navy bg-navy text-white"
                    : "border-border bg-white text-navy hover:border-navy/40"
                }`}
              >
                <input
                  type="radio"
                  name="intent"
                  value={option.value}
                  checked={intent === option.value && !siteVisit}
                  onChange={() => {
                    setIntent(option.value);
                    setSiteVisit(false);
                  }}
                  className="sr-only"
                />
                {option.label}
              </label>
            ))}
          </div>
        </div>
      ) : (
        <input type="hidden" name="intent" value="unknown" />
      )}

      <div>
        <label htmlFor="enquiry-message" className="mb-1.5 block text-sm font-medium text-navy">
          Message
        </label>
        <textarea
          id="enquiry-message"
          name="message"
          rows={3}
          placeholder={
            propertyTitle
              ? `I'm interested in ${propertyTitle}. Please share the best price and a site visit slot.`
              : "Share your requirement — budget, preferred locality, timeline."
          }
          className="w-full rounded-lg border border-border bg-white px-3 py-2 text-sm outline-none focus:border-navy/40 focus:ring-2 focus:ring-ring/40"
        />
      </div>

      {showSiteVisit ? (
        <div className="rounded-lg border border-border bg-cream/60 p-3">
          <label className="flex items-center gap-2 text-sm font-medium text-navy">
            <input
              type="checkbox"
              checked={siteVisit}
              onChange={(event) => setSiteVisit(event.target.checked)}
              className="h-4 w-4 accent-[#101c2c]"
            />
            Schedule a site visit
          </label>
          {siteVisit ? (
            <div className="mt-3 grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="visit-date" className="mb-1 block text-xs font-medium text-muted-foreground">
                  Preferred date
                </label>
                <input
                  id="visit-date"
                  name="visitDate"
                  type="date"
                  className="h-10 w-full rounded-lg border border-border bg-white px-3 text-sm outline-none focus:border-navy/40"
                />
              </div>
              <div>
                <label htmlFor="visit-time" className="mb-1 block text-xs font-medium text-muted-foreground">
                  Preferred time
                </label>
                <input
                  id="visit-time"
                  name="visitTime"
                  type="time"
                  className="h-10 w-full rounded-lg border border-border bg-white px-3 text-sm outline-none focus:border-navy/40"
                />
              </div>
            </div>
          ) : null}
        </div>
      ) : null}

      <SubmitButton label={siteVisit ? "Schedule site visit" : submitLabel} />

      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => {
            const url = `https://wa.me/${whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(
              `Hello, I am interested in ${propertyTitle ?? "a property in Delhi NCR"}. Please share details.`,
            )}`;
            window.open(url, "_blank", "noopener,noreferrer");
          }}
          className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-lg border border-[#25D366]/40 bg-white text-sm font-medium text-[#128C4B] transition-colors hover:bg-[#25D366]/10"
        >
          <MessageCircle className="h-4 w-4" aria-hidden />
          WhatsApp broker
        </button>
        <button
          type="button"
          onClick={() => toast.info("Our broker desk will call you back shortly.")}
          className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-lg border border-border bg-white text-sm font-medium text-navy transition-colors hover:border-navy/40"
        >
          <PhoneCall className="h-4 w-4" aria-hidden />
          Talk now
        </button>
      </div>

      {siteVisit ? (
        <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <CalendarCheck className="h-3.5 w-3.5" aria-hidden />
          We confirm the slot with the builder or owner before the visit.
        </p>
      ) : null}
    </form>
  );
}

function SubmitButton({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-navy text-sm font-semibold text-white transition-colors hover:bg-navy-soft disabled:opacity-70"
    >
      {pending ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : null}
      {pending ? "Sending…" : label}
    </button>
  );
}
