"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { Loader2 } from "lucide-react";
import { submitProjectAction } from "@/app/actions/builders";
import type { ActionState } from "@/app/actions/auth";

const initialState: ActionState = { ok: false };
const inputClass =
  "h-11 w-full rounded-lg border border-border bg-white px-3 text-sm outline-none focus:border-navy/40 focus:ring-2 focus:ring-ring/40";

function Submit() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-navy px-6 text-sm font-semibold text-white hover:bg-navy-soft disabled:opacity-70"
    >
      {pending ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : null}
      Submit for approval
    </button>
  );
}

function Field({ label, name, error, children }: { label: string; name: string; error?: string; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={name} className="mb-1.5 block text-sm font-medium text-navy">
        {label}
      </label>
      {children}
      {error ? <p className="mt-1 text-xs text-destructive">{error}</p> : null}
    </div>
  );
}

export function ProjectForm() {
  const [state, formAction] = useActionState(submitProjectAction, initialState);
  const e = state.fieldErrors ?? {};
  return (
    <form action={formAction} className="space-y-4">
      {state.message ? (
        <p
          className={`rounded-lg border p-3 text-sm ${
            state.ok ? "border-green-200 bg-green-50 text-green-800" : "border-destructive/30 bg-destructive/5 text-destructive"
          }`}
        >
          {state.message}
        </p>
      ) : null}
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Company / developer name" name="companyName" error={e.companyName}>
          <input id="companyName" name="companyName" required className={inputClass} />
        </Field>
        <Field label="Project name" name="name" error={e.name}>
          <input id="name" name="name" required className={inputClass} />
        </Field>
        <Field label="City" name="city" error={e.city}>
          <input id="city" name="city" required placeholder="Noida" className={inputClass} />
        </Field>
        <Field label="Sector / locality" name="locality">
          <input id="locality" name="locality" className={inputClass} />
        </Field>
        <Field label="Configurations" name="configuration" error={e.configuration}>
          <input id="configuration" name="configuration" required placeholder="2, 3, 4 BHK" className={inputClass} />
        </Field>
        <Field label="Possession" name="possession">
          <input id="possession" name="possession" placeholder="Dec 2028 / Ready" className={inputClass} />
        </Field>
        <Field label="Project status" name="status">
          <select id="status" name="status" defaultValue="launched" className={inputClass}>
            <option value="launched">Launched</option>
            <option value="under-construction">Under construction</option>
            <option value="ready">Ready to move</option>
            <option value="sold-out">Sold out</option>
          </select>
        </Field>
      </div>
      <Field label="About the project" name="description" error={e.description}>
        <textarea
          id="description"
          name="description"
          rows={3}
          required
          className="w-full rounded-lg border border-border bg-white px-3 py-2 text-sm outline-none focus:border-navy/40"
        />
      </Field>
      <Field label="Available inventory (units, floors, price bands)" name="inventoryNotes">
        <textarea
          id="inventoryNotes"
          name="inventoryNotes"
          rows={3}
          className="w-full rounded-lg border border-border bg-white px-3 py-2 text-sm outline-none focus:border-navy/40"
        />
      </Field>
      <Submit />
    </form>
  );
}
