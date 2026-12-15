"use client";

import { useActionState } from "react";
import { ImageUploader } from "@/components/property/image-uploader";
import { useFormStatus } from "react-dom";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import { CATEGORY_LABELS, type Property, type PropertyCategory } from "@/lib/types";
import type { ActionState } from "@/app/actions/auth";

const initialState: ActionState = { ok: false };

const inputClass =
  "h-11 w-full rounded-lg border border-border bg-white px-3 text-sm outline-none focus:border-navy/40 focus:ring-2 focus:ring-ring/40";

export function PropertyForm({
  action,
  mode,
  initial,
  builders,
  id,
}: {
  action: (prev: ActionState, formData: FormData) => Promise<ActionState>;
  mode: "owner" | "admin";
  initial?: Partial<Property>;
  builders: { id: string; name: string }[];
  id?: string;
}) {
  const [state, formAction] = useActionState(action, initialState);

  return (
    <form action={formAction} className="space-y-8">
      {id ? <input type="hidden" name="id" value={id} /> : null}

      {state.ok ? (
        <p className="rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-800">
          {state.message}
        </p>
      ) : null}
      {state.ok === false && state.message ? (
        <p className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
          {state.message}
        </p>
      ) : null}

      <section className="card-surface p-6">
        <h2 className="font-display text-lg font-semibold text-navy">Property details</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Field label="Property title" name="title" error={state.fieldErrors?.title}>
            <input name="title" defaultValue={initial?.title} required className={inputClass} />
          </Field>
          <Field label="City" name="city" error={state.fieldErrors?.city}>
            <input name="city" defaultValue={initial?.city} required className={inputClass} />
          </Field>
          <Field label="Sector" name="sector">
            <input name="sector" defaultValue={initial?.sector} className={inputClass} />
          </Field>
          <Field label="Locality" name="locality">
            <input name="locality" defaultValue={initial?.locality} className={inputClass} />
          </Field>
          <Field label="Full address" name="address">
            <input name="address" defaultValue={initial?.address} className={inputClass} />
          </Field>
          <Field label="Transaction" name="transaction">
            <select name="transaction" defaultValue={initial?.transaction ?? "buy"} className={inputClass}>
              <option value="buy">Buy</option>
              <option value="rent">Rent</option>
              <option value="lease">Lease</option>
            </select>
          </Field>
          <Field label="Property type" name="category" error={state.fieldErrors?.category}>
            <select name="category" defaultValue={initial?.category ?? "apartment"} className={inputClass}>
              {Object.entries(CATEGORY_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Configuration" name="configuration">
            <input name="configuration" defaultValue={initial?.configuration} placeholder="3 BHK" className={inputClass} />
          </Field>
          <Field label="BHK / rooms" name="bhk">
            <input name="bhk" type="number" min={0} defaultValue={initial?.bhk ?? 3} className={inputClass} />
          </Field>
          <Field label="Floor information" name="floorInfo">
            <input name="floorInfo" defaultValue={initial?.floorInfo} placeholder="4th floor of an 8-floor building" className={inputClass} />
          </Field>
          <Field label="Total floors" name="totalFloors">
            <input name="totalFloors" type="number" min={0} defaultValue={initial?.totalFloors ?? 0} className={inputClass} />
          </Field>
          <Field label="Facing" name="facing">
            <input name="facing" defaultValue={initial?.facing} placeholder="North-East" className={inputClass} />
          </Field>
        </div>
      </section>

      <section className="card-surface p-6">
        <h2 className="font-display text-lg font-semibold text-navy">Area, pricing & possession</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Field label="Carpet area (sq.ft)" name="carpetArea">
            <input name="carpetArea" type="number" min={0} defaultValue={initial?.carpetArea ?? 0} className={inputClass} />
          </Field>
          <Field label="Super built-up area (sq.ft)" name="superBuiltUpArea">
            <input name="superBuiltUpArea" type="number" min={0} defaultValue={initial?.superBuiltUpArea ?? 0} className={inputClass} />
          </Field>
          <Field label="Plot area (sq.ft)" name="plotArea">
            <input name="plotArea" type="number" min={0} defaultValue={initial?.plotArea ?? 0} className={inputClass} />
          </Field>
          <Field label="Asking price" name="price" error={state.fieldErrors?.price}>
            <input name="price" type="number" min={0} defaultValue={initial?.price ?? 0} className={inputClass} />
          </Field>
          <Field label="Price quoted as" name="priceUnit">
            <select name="priceUnit" defaultValue={initial?.priceUnit ?? "total"} className={inputClass}>
              <option value="total">Total amount</option>
              <option value="per-month">Per month</option>
              <option value="per-sqft">Per sq.ft</option>
            </select>
          </Field>
          <Field label="Possession status" name="possessionStatus">
            <select name="possessionStatus" defaultValue={initial?.possessionStatus ?? "ready-to-move"} className={inputClass}>
              <option value="ready-to-move">Ready to move</option>
              <option value="under-construction">Under construction</option>
              <option value="possession-given">Possession given</option>
            </select>
          </Field>
          <Field label="Furnishing" name="furnishing">
            <select name="furnishing" defaultValue={initial?.furnishing ?? "semi-furnished"} className={inputClass}>
              <option value="unfurnished">Unfurnished</option>
              <option value="semi-furnished">Semi-furnished</option>
              <option value="furnished">Furnished</option>
            </select>
          </Field>
          <Field label="Availability" name="availability">
            <input name="availability" defaultValue={initial?.availability ?? "available"} className={inputClass} />
          </Field>
          <Field label="RERA registration" name="reraId">
            <input name="reraId" defaultValue={initial?.reraId} className={inputClass} />
          </Field>
        </div>
      </section>

      {mode === "admin" ? (
        <section className="card-surface p-6">
          <h2 className="font-display text-lg font-semibold text-navy">Publishing</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Field label="Builder / developer" name="builderId">
              <select name="builderId" defaultValue={initial?.builderId ?? ""} className={inputClass}>
                <option value="">No builder</option>
                {builders.map((builder) => (
                  <option key={builder.id} value={builder.id}>
                    {builder.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Project name" name="projectName">
              <input name="projectName" defaultValue={initial?.projectName} className={inputClass} />
            </Field>
            <Field label="Listing status" name="status">
              <select name="status" defaultValue={initial?.status ?? "published"} className={inputClass}>
                <option value="published">Published</option>
                <option value="pending">Pending review</option>
                <option value="rejected">Rejected</option>
                <option value="draft">Draft</option>
              </select>
            </Field>
            <Field label="Listing source" name="source">
              <select name="source" defaultValue={initial?.source ?? "broker"} className={inputClass}>
                <option value="broker">Broker</option>
                <option value="owner">Owner</option>
                <option value="builder">Builder</option>
              </select>
            </Field>
            <div className="flex items-end gap-5">
              <label className="flex items-center gap-2 text-sm text-navy">
                <input type="checkbox" name="verified" value="true" defaultChecked={initial?.verified} className="h-4 w-4 accent-[#101c2c]" />
                Verified
              </label>
              <label className="flex items-center gap-2 text-sm text-navy">
                <input type="checkbox" name="featured" value="true" defaultChecked={initial?.featured} className="h-4 w-4 accent-[#101c2c]" />
                Featured
              </label>
            </div>
          </div>
        </section>
      ) : (
        <section className="card-surface p-6">
          <h2 className="font-display text-lg font-semibold text-navy">Your details</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Field label="Your name" name="submittedByName" error={state.fieldErrors?.submittedByName}>
              <input name="submittedByName" defaultValue={initial?.submittedByName} className={inputClass} />
            </Field>
            <Field label="Phone number" name="submittedByPhone" error={state.fieldErrors?.submittedByPhone}>
              <input name="submittedByPhone" type="tel" defaultValue={initial?.submittedByPhone} className={inputClass} />
            </Field>
            <Field label="Listing as" name="source">
              <select name="source" defaultValue="owner" className={inputClass}>
                <option value="owner">Property owner</option>
                <option value="builder">Builder / developer</option>
              </select>
            </Field>
            <Field label="Ownership details" name="description" error={state.fieldErrors?.description}>
              <textarea
                name="description"
                rows={4}
                defaultValue={initial?.description}
                placeholder="Ownership, floor details, titles, society details and anything a buyer should know."
                className="w-full rounded-lg border border-border bg-white px-3 py-2 text-sm outline-none focus:border-navy/40"
              />
            </Field>
          </div>
        </section>
      )}

      <section className="card-surface p-6">
        <h2 className="font-display text-lg font-semibold text-navy">
          {mode === "admin" ? "Description, amenities & photos" : "Property details, amenities & photos"}
        </h2>
        <div className="mt-4 grid gap-4">
          {mode === "admin" ? (
            <Field label="Description" name="description" error={state.fieldErrors?.description}>
              <textarea
                name="description"
                rows={4}
                defaultValue={initial?.description}
                className="w-full rounded-lg border border-border bg-white px-3 py-2 text-sm outline-none focus:border-navy/40"
              />
            </Field>
          ) : null}
          <Field label="Amenities (comma separated)" name="amenities">
            <input
              name="amenities"
              defaultValue={initial?.amenities?.join(", ")}
              placeholder="Covered parking, Modular kitchen, Power backup"
              className={inputClass}
            />
          </Field>
          <Field label="Property photos" name="images">
            <ImageUploader initial={initial?.images ?? []} />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Map latitude" name="mapLat">
              <input name="mapLat" type="number" step="any" defaultValue={initial?.mapLat ?? 28.627} className={inputClass} />
            </Field>
            <Field label="Map longitude" name="mapLng">
              <input name="mapLng" type="number" step="any" defaultValue={initial?.mapLng ?? 77.34} className={inputClass} />
            </Field>
          </div>
        </div>
      </section>

      <div className="flex flex-wrap items-center gap-3">
        <SubmitButton label={mode === "owner" ? "Submit for verification" : id ? "Save changes" : "Create property"} />
        {mode === "owner" ? (
          <Link href="/properties" className="text-sm font-medium text-muted-foreground hover:text-navy">
            Browse listings instead
          </Link>
        ) : null}
      </div>
    </form>
  );
}

function Field({
  label,
  name,
  error,
  children,
}: {
  label: string;
  name: string;
  error?: string;
  children: React.ReactNode;
}) {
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

function SubmitButton({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-navy px-6 text-sm font-semibold text-white transition-colors hover:bg-navy-soft disabled:opacity-70"
    >
      {pending ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : null}
      {pending ? "Saving…" : label}
    </button>
  );
}

export type { PropertyCategory };
