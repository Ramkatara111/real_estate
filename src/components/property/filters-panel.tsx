"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useState } from "react";
import { SlidersHorizontal, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CATEGORY_LABELS, NCR_CITIES, type PropertyCategory } from "@/lib/types";

const CATEGORY_OPTIONS = Object.entries(CATEGORY_LABELS) as [PropertyCategory, string][];

const BUDGET_OPTIONS = [
  { value: "", label: "Any budget" },
  { value: "0-5000000", label: "Under ₹50 L" },
  { value: "5000000-10000000", label: "₹50 L – ₹1 Cr" },
  { value: "10000000-20000000", label: "₹1 – 2 Cr" },
  { value: "20000000-35000000", label: "₹2 – 3.5 Cr" },
  { value: "35000000-100000000", label: "₹3.5 Cr+" },
];

const POSSESSION_OPTIONS = [
  { value: "", label: "Any possession" },
  { value: "ready-to-move", label: "Ready to move" },
  { value: "under-construction", label: "Under construction" },
  { value: "possession-given", label: "Possession given" },
];

const FURNISHING_OPTIONS = [
  { value: "", label: "Any furnishing" },
  { value: "unfurnished", label: "Unfurnished" },
  { value: "semi-furnished", label: "Semi-furnished" },
  { value: "furnished", label: "Furnished" },
];

const SORT_OPTIONS = [
  { value: "newest", label: "Newest listings" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "featured", label: "Featured properties" },
  { value: "area-desc", label: "Largest area" },
];

export function FiltersPanel({
  sectors,
  localities,
  builders,
}: {
  sectors: string[];
  localities: string[];
  builders: { id: string; name: string }[];
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [open, setOpen] = useState(false);

  const current = (key: string) => searchParams.get(key) ?? "";

  function update(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (value) params.set(key, value);
    else params.delete(key);
    params.delete("page");
    router.push(`${pathname}?${params.toString()}`);
  }

  function reset() {
    router.push(pathname);
  }

  const selectClass =
    "h-11 w-full rounded-lg border border-border bg-white px-3 text-sm text-navy outline-none focus:border-navy/40 focus:ring-2 focus:ring-ring/40";

  const fields = (
    <>
      <div className="space-y-4">
        <FilterField label="City">
          <select value={current("city")} onChange={(e) => update("city", e.target.value)} className={selectClass}>
            <option value="">All cities</option>
            {NCR_CITIES.map((city) => (
              <option key={city} value={city}>
                {city}
              </option>
            ))}
          </select>
        </FilterField>

        <FilterField label="Sector">
          <select value={current("sector")} onChange={(e) => update("sector", e.target.value)} className={selectClass}>
            <option value="">All sectors</option>
            {sectors.map((sector) => (
              <option key={sector} value={sector}>
                {sector}
              </option>
            ))}
          </select>
        </FilterField>

        <FilterField label="Locality">
          <select value={current("locality")} onChange={(e) => update("locality", e.target.value)} className={selectClass}>
            <option value="">All localities</option>
            {localities.map((locality) => (
              <option key={locality} value={locality}>
                {locality}
              </option>
            ))}
          </select>
        </FilterField>

        <FilterField label="Transaction">
          <select value={current("transaction")} onChange={(e) => update("transaction", e.target.value)} className={selectClass}>
            <option value="">Buy, rent or lease</option>
            <option value="buy">Buy</option>
            <option value="rent">Rent</option>
            <option value="lease">Lease</option>
          </select>
        </FilterField>

        <FilterField label="Property type">
          <select value={current("category")} onChange={(e) => update("category", e.target.value)} className={selectClass}>
            <option value="">All property types</option>
            {CATEGORY_OPTIONS.map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </FilterField>

        <FilterField label="Configuration">
          <select value={current("bhk")} onChange={(e) => update("bhk", e.target.value)} className={selectClass}>
            <option value="">Any configuration</option>
            <option value="2">2 BHK</option>
            <option value="3">3 BHK</option>
            <option value="4">4 BHK</option>
            <option value="5">5 BHK</option>
          </select>
        </FilterField>

        <FilterField label="Budget">
          <select
            value={
              current("minPrice") || current("maxPrice")
                ? `${current("minPrice") || 0}-${current("maxPrice") || ""}`
                : ""
            }
            onChange={(e) => {
              const [min, max] = e.target.value.split("-");
              const params = new URLSearchParams(searchParams.toString());
              if (min) params.set("minPrice", min);
              else params.delete("minPrice");
              if (max) params.set("maxPrice", max);
              else params.delete("maxPrice");
              params.delete("page");
              router.push(`${pathname}?${params.toString()}`);
            }}
            className={selectClass}
          >
            {BUDGET_OPTIONS.map((option) => (
              <option key={option.label} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </FilterField>

        <FilterField label="Carpet area (sq.ft)">
          <div className="flex items-center gap-2">
            <input
              type="number"
              inputMode="numeric"
              placeholder="Min"
              defaultValue={current("minArea")}
              onBlur={(e) => update("minArea", e.target.value)}
              className={selectClass}
            />
            <input
              type="number"
              inputMode="numeric"
              placeholder="Max"
              defaultValue={current("maxArea")}
              onBlur={(e) => update("maxArea", e.target.value)}
              className={selectClass}
            />
          </div>
        </FilterField>

        <FilterField label="Possession">
          <select value={current("possession")} onChange={(e) => update("possession", e.target.value)} className={selectClass}>
            {POSSESSION_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </FilterField>

        <FilterField label="Furnishing">
          <select value={current("furnishing")} onChange={(e) => update("furnishing", e.target.value)} className={selectClass}>
            {FURNISHING_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </FilterField>

        <FilterField label="Builder / developer">
          <select value={current("builder")} onChange={(e) => update("builder", e.target.value)} className={selectClass}>
            <option value="">All builders</option>
            {builders.map((builder) => (
              <option key={builder.id} value={builder.id}>
                {builder.name}
              </option>
            ))}
          </select>
        </FilterField>

        <Button variant="outline" className="w-full rounded-lg" onClick={reset}>
          Clear all filters
        </Button>
      </div>
    </>
  );

  return (
    <>
      <div className="mb-4 flex items-center justify-between lg:hidden">
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          className="inline-flex h-11 items-center gap-2 rounded-lg border border-border bg-white px-4 text-sm font-medium text-navy"
          aria-expanded={open}
        >
          <SlidersHorizontal className="h-4 w-4" aria-hidden />
          Filters
        </button>
        <span className="text-sm text-muted-foreground">Use filters to narrow results</span>
      </div>

      <aside
        className={`${open ? "block" : "hidden"} card-surface p-5 lg:sticky lg:top-28 lg:block lg:max-h-[calc(100vh-8rem)] lg:overflow-y-auto`}
        aria-label="Property filters"
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold text-navy">Filters</h2>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="rounded p-1 text-muted-foreground lg:hidden"
            aria-label="Close filters"
          >
            <X className="h-4 w-4" aria-hidden />
          </button>
        </div>
        {fields}
      </aside>
    </>
  );
}

function FilterField({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        {label}
      </label>
      {children}
    </div>
  );
}

export function SortSelect() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  return (
    <label className="flex items-center gap-2 text-sm text-muted-foreground">
      <span className="hidden sm:inline">Sort by</span>
      <select
        value={searchParams.get("sort") ?? "newest"}
        onChange={(event) => {
          const params = new URLSearchParams(searchParams.toString());
          if (event.target.value === "newest") params.delete("sort");
          else params.set("sort", event.target.value);
          params.delete("page");
          router.push(`${pathname}?${params.toString()}`);
        }}
        className="h-11 rounded-lg border border-border bg-white px-3 text-sm text-navy outline-none focus:border-navy/40"
      >
        {SORT_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}
