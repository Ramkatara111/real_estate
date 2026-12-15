"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { Loader2 } from "lucide-react";
import {
  addLeadNoteAction,
  createSiteVisitAction,
} from "@/app/actions/leads-admin";
import {
  createOwnerContactAction,
  updateSettingsAction,
} from "@/app/actions/properties";
import { saveBuilderAction } from "@/app/actions/builders";
import { changePasswordAction } from "@/app/actions/auth";
import type { ActionState } from "@/app/actions/auth";
import type { AdminSettings } from "@/lib/types";

const initialState: ActionState = { ok: false };
const inputClass =
  "h-10 w-full rounded-lg border border-border bg-white px-3 text-sm outline-none focus:border-navy/40 focus:ring-2 focus:ring-ring/40";

export function LeadNoteForm({
  leadId,
  converted = false,
  commission,
}: {
  leadId: string;
  converted?: boolean;
  commission?: number;
}) {
  const [state, formAction] = useActionState(addLeadNoteAction, initialState);

  return (
    <form action={formAction} className="mt-3 space-y-2">
      <input type="hidden" name="id" value={leadId} />
      <label htmlFor={`note-${leadId}`} className="sr-only">
        Add an internal note
      </label>
      <textarea
        id={`note-${leadId}`}
        name="note"
        rows={2}
        placeholder="Add an internal note (only visible to the team)"
        className="w-full rounded-lg border border-border bg-white px-3 py-2 text-sm outline-none focus:border-navy/40"
      />
      <div className="flex flex-wrap items-center gap-2">
        <label htmlFor={`followup-${leadId}`} className="text-xs text-muted-foreground">
          Follow up on
        </label>
        <input
          id={`followup-${leadId}`}
          name="followUpDate"
          type="date"
          className="h-9 rounded-lg border border-border bg-white px-2 text-xs text-navy"
        />
        {converted ? (
          <>
            <label htmlFor={`commission-${leadId}`} className="text-xs text-muted-foreground">
              Commission earned (₹)
            </label>
            <input
              id={`commission-${leadId}`}
              name="commission"
              type="number"
              min={0}
              step={1000}
              defaultValue={commission || ""}
              className="h-9 w-32 rounded-lg border border-border bg-white px-2 text-xs text-navy"
            />
          </>
        ) : null}
        <SaveButton label={state.ok ? "Saved" : "Save"} />
      </div>
      {state.ok === false && state.message ? (
        <p className="text-xs text-destructive">{state.message}</p>
      ) : null}
    </form>
  );
}

export function SiteVisitForm({ propertyTitle = "" }: { propertyTitle?: string }) {
  const [state, formAction] = useActionState(createSiteVisitAction, initialState);

  return (
    <form action={formAction} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
      <div className="sm:col-span-2">
        <label htmlFor="visit-property" className="mb-1 block text-xs font-medium text-muted-foreground">
          Property
        </label>
        <input
          id="visit-property"
          name="propertyTitle"
          required
          defaultValue={propertyTitle}
          placeholder="Property name"
          className={inputClass}
        />
      </div>
      <div>
        <label htmlFor="visit-customer" className="mb-1 block text-xs font-medium text-muted-foreground">
          Customer
        </label>
        <input id="visit-customer" name="customerName" required className={inputClass} />
      </div>
      <div>
        <label htmlFor="visit-phone" className="mb-1 block text-xs font-medium text-muted-foreground">
          Phone
        </label>
        <input id="visit-phone" name="customerPhone" type="tel" required className={inputClass} />
      </div>
      <div>
        <label htmlFor="visit-date" className="mb-1 block text-xs font-medium text-muted-foreground">
          Date
        </label>
        <input id="visit-date" name="date" type="date" required className={inputClass} />
      </div>
      <div>
        <label htmlFor="visit-time" className="mb-1 block text-xs font-medium text-muted-foreground">
          Time
        </label>
        <input id="visit-time" name="time" type="time" required className={inputClass} />
      </div>
      {state.ok ? (
        <p className="text-xs text-green-700 sm:col-span-6">{state.message}</p>
      ) : state.message ? (
        <p className="text-xs text-destructive sm:col-span-6">{state.message}</p>
      ) : null}
      <div className="sm:col-span-6">
        <SaveButton label="Schedule site visit" />
      </div>
    </form>
  );
}

export function OwnerContactForm() {
  const [state, formAction] = useActionState(createOwnerContactAction, initialState);

  return (
    <form action={formAction} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      <div>
        <label htmlFor="owner-name" className="mb-1 block text-xs font-medium text-muted-foreground">
          Name
        </label>
        <input id="owner-name" name="name" required className={inputClass} />
      </div>
      <div>
        <label htmlFor="owner-org" className="mb-1 block text-xs font-medium text-muted-foreground">
          Organisation
        </label>
        <input id="owner-org" name="organization" className={inputClass} />
      </div>
      <div>
        <label htmlFor="owner-phone" className="mb-1 block text-xs font-medium text-muted-foreground">
          Phone
        </label>
        <input id="owner-phone" name="phone" type="tel" required className={inputClass} />
      </div>
      <div>
        <label htmlFor="owner-email" className="mb-1 block text-xs font-medium text-muted-foreground">
          Email
        </label>
        <input id="owner-email" name="email" type="email" className={inputClass} />
      </div>
      <div>
        <label htmlFor="owner-type" className="mb-1 block text-xs font-medium text-muted-foreground">
          Type
        </label>
        <select id="owner-type" name="type" defaultValue="owner" className={inputClass}>
          <option value="owner">Property owner</option>
          <option value="landlord">Landlord</option>
          <option value="developer">Independent developer</option>
          <option value="builder-sales-rep">Builder sales representative</option>
        </select>
      </div>
      <div>
        <label htmlFor="owner-locality" className="mb-1 block text-xs font-medium text-muted-foreground">
          Locality
        </label>
        <input id="owner-locality" name="locality" className={inputClass} />
      </div>
      <div>
        <label htmlFor="owner-inventory" className="mb-1 block text-xs font-medium text-muted-foreground">
          Inventory count
        </label>
        <input id="owner-inventory" name="inventoryCount" type="number" min={0} defaultValue={1} className={inputClass} />
      </div>
      <div>
        <label htmlFor="owner-notes" className="mb-1 block text-xs font-medium text-muted-foreground">
          Internal notes
        </label>
        <input id="owner-notes" name="notes" className={inputClass} />
      </div>
      <div className="sm:col-span-2 lg:col-span-4">
        {state.ok ? (
          <p className="text-xs text-green-700">{state.message}</p>
        ) : state.message ? (
          <p className="text-xs text-destructive">{state.message}</p>
        ) : null}
        <SaveButton label="Add contact" className="mt-2" />
      </div>
    </form>
  );
}

export function SettingsForm({ settings }: { settings: AdminSettings }) {
  const [state, formAction] = useActionState(updateSettingsAction, initialState);

  return (
    <form action={formAction} className="grid gap-3 sm:grid-cols-2">
      <div>
        <label htmlFor="settings-brand" className="mb-1 block text-xs font-medium text-muted-foreground">
          Brand name
        </label>
        <input id="settings-brand" name="brandName" defaultValue={settings.brandName} className={inputClass} />
      </div>
      <div>
        <label htmlFor="settings-tagline" className="mb-1 block text-xs font-medium text-muted-foreground">
          Tagline
        </label>
        <input id="settings-tagline" name="tagline" defaultValue={settings.tagline} className={inputClass} />
      </div>
      <div>
        <label htmlFor="settings-phone" className="mb-1 block text-xs font-medium text-muted-foreground">
          Phone
        </label>
        <input id="settings-phone" name="phone" defaultValue={settings.phone} className={inputClass} />
      </div>
      <div>
        <label htmlFor="settings-whatsapp" className="mb-1 block text-xs font-medium text-muted-foreground">
          WhatsApp number (with country code)
        </label>
        <input id="settings-whatsapp" name="whatsapp" defaultValue={settings.whatsapp} className={inputClass} />
      </div>
      <div>
        <label htmlFor="settings-email" className="mb-1 block text-xs font-medium text-muted-foreground">
          Business email
        </label>
        <input id="settings-email" name="email" type="email" defaultValue={settings.email} className={inputClass} />
      </div>
      <div>
        <label htmlFor="settings-hours" className="mb-1 block text-xs font-medium text-muted-foreground">
          Office hours
        </label>
        <input id="settings-hours" name="officeHours" defaultValue={settings.officeHours} className={inputClass} />
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="settings-address" className="mb-1 block text-xs font-medium text-muted-foreground">
          Office address
        </label>
        <input id="settings-address" name="address" defaultValue={settings.address} className={inputClass} />
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="settings-map" className="mb-1 block text-xs font-medium text-muted-foreground">
          Google Maps embed URL
        </label>
        <input id="settings-map" name="mapEmbedUrl" defaultValue={settings.mapEmbedUrl} className={inputClass} />
      </div>
      <div className="flex items-center gap-5">
        <label className="flex items-center gap-2 text-sm text-navy">
          <input type="checkbox" name="emailNotifications" value="true" defaultChecked={settings.emailNotifications} className="h-4 w-4 accent-[#101c2c]" />
          Send email notifications
        </label>
        <label className="flex items-center gap-2 text-sm text-navy">
          <input type="checkbox" name="demoMode" value="true" defaultChecked={settings.demoMode} className="h-4 w-4 accent-[#101c2c]" />
          Demo data mode
        </label>
      </div>
      <div className="sm:col-span-2">
        {state.ok ? (
          <p className="text-xs text-green-700">{state.message}</p>
        ) : state.message ? (
          <p className="text-xs text-destructive">{state.message}</p>
        ) : null}
        <SaveButton label="Save settings" className="mt-2" />
      </div>
    </form>
  );
}

function SaveButton({ label, className = "" }: { label: string; className?: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className={`inline-flex h-10 items-center justify-center gap-2 rounded-full bg-navy px-5 text-sm font-semibold text-white transition-colors hover:bg-navy-soft disabled:opacity-70 ${className}`}
    >
      {pending ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : null}
      {pending ? "Saving…" : label}
    </button>
  );
}

export function BuilderForm({
  builder,
}: {
  builder?: { id: string; name: string; description: string; locations: string[]; established: string; website: string; affiliationNote: string };
}) {
  const [state, formAction] = useActionState(saveBuilderAction, initialState);
  return (
    <form action={formAction} className="grid gap-3 sm:grid-cols-2">
      {builder ? <input type="hidden" name="id" value={builder.id} /> : null}
      <div>
        <label className="mb-1 block text-xs font-medium text-muted-foreground" htmlFor={`b-name-${builder?.id ?? "new"}`}>
          Developer name
        </label>
        <input id={`b-name-${builder?.id ?? "new"}`} name="name" required defaultValue={builder?.name} className={inputClass} />
        {state.fieldErrors?.name ? <p className="mt-1 text-xs text-destructive">{state.fieldErrors.name}</p> : null}
      </div>
      <div>
        <label className="mb-1 block text-xs font-medium text-muted-foreground" htmlFor={`b-loc-${builder?.id ?? "new"}`}>
          Active locations (comma separated)
        </label>
        <input id={`b-loc-${builder?.id ?? "new"}`} name="locations" defaultValue={builder?.locations.join(", ")} placeholder="Noida, Gurugram" className={inputClass} />
      </div>
      <div>
        <label className="mb-1 block text-xs font-medium text-muted-foreground" htmlFor={`b-est-${builder?.id ?? "new"}`}>
          Established
        </label>
        <input id={`b-est-${builder?.id ?? "new"}`} name="established" defaultValue={builder?.established} className={inputClass} />
      </div>
      <div>
        <label className="mb-1 block text-xs font-medium text-muted-foreground" htmlFor={`b-web-${builder?.id ?? "new"}`}>
          Website
        </label>
        <input id={`b-web-${builder?.id ?? "new"}`} name="website" defaultValue={builder?.website} className={inputClass} />
      </div>
      <div className="sm:col-span-2">
        <label className="mb-1 block text-xs font-medium text-muted-foreground" htmlFor={`b-desc-${builder?.id ?? "new"}`}>
          Description
        </label>
        <textarea
          id={`b-desc-${builder?.id ?? "new"}`}
          name="description"
          rows={3}
          defaultValue={builder?.description}
          className="w-full rounded-lg border border-border bg-white px-3 py-2 text-sm outline-none focus:border-navy/40"
        />
      </div>
      <div className="sm:col-span-2">
        <label className="mb-1 block text-xs font-medium text-muted-foreground" htmlFor={`b-note-${builder?.id ?? "new"}`}>
          Relationship note shown publicly (leave blank for the standard &quot;no official partnership&quot; wording)
        </label>
        <input id={`b-note-${builder?.id ?? "new"}`} name="affiliationNote" defaultValue={builder?.affiliationNote} className={inputClass} />
      </div>
      {state.message ? (
        <p className={`text-xs sm:col-span-2 ${state.ok ? "text-green-700" : "text-destructive"}`}>{state.message}</p>
      ) : null}
      <div className="sm:col-span-2">
        <SaveButton label={builder ? "Save developer" : "Add developer"} />
      </div>
    </form>
  );
}

export function ChangePasswordForm() {
  const [state, formAction] = useActionState(changePasswordAction, initialState);
  return (
    <form action={formAction} className="grid gap-3 sm:grid-cols-2">
      <div>
        <label htmlFor="cp-current" className="mb-1 block text-xs font-medium text-muted-foreground">
          Current password
        </label>
        <input id="cp-current" name="currentPassword" type="password" autoComplete="current-password" required className={inputClass} />
        {state.fieldErrors?.currentPassword ? <p className="mt-1 text-xs text-destructive">{state.fieldErrors.currentPassword}</p> : null}
      </div>
      <div>
        <label htmlFor="cp-new" className="mb-1 block text-xs font-medium text-muted-foreground">
          New password (10+ characters)
        </label>
        <input id="cp-new" name="newPassword" type="password" autoComplete="new-password" required className={inputClass} />
        {state.fieldErrors?.newPassword ? <p className="mt-1 text-xs text-destructive">{state.fieldErrors.newPassword}</p> : null}
      </div>
      {state.ok ? <p className="text-xs text-green-700 sm:col-span-2">{state.message}</p> : null}
      <div className="sm:col-span-2">
        <SaveButton label="Change password" />
      </div>
    </form>
  );
}
