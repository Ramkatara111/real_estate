"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Search, MapPin } from "lucide-react";
import { NCR_CITIES } from "@/lib/types";

const TRANSACTIONS = [
  { value: "", label: "Buy / Rent" },
  { value: "buy", label: "Buy" },
  { value: "rent", label: "Rent" },
  { value: "lease", label: "Lease / Commercial" },
];

const PROPERTY_TYPES = [
  { value: "", label: "Any property type" },
  { value: "apartment", label: "Apartment" },
  { value: "luxury-apartment", label: "Luxury apartment" },
  { value: "builder-floor", label: "Builder floor" },
  { value: "villa", label: "Villa" },
  { value: "independent-house", label: "Independent house" },
  { value: "penthouse", label: "Penthouse" },
  { value: "plot", label: "Plot / land" },
  { value: "office-space", label: "Office space" },
  { value: "retail-shop", label: "Retail shop" },
  { value: "showroom", label: "Showroom" },
  { value: "co-working-space", label: "Co-working space" },
];

const BUDGETS = [
  { value: "", label: "Any budget" },
  { value: "0-5000000", label: "Under ₹50 L" },
  { value: "5000000-10000000", label: "₹50 L – ₹1 Cr" },
  { value: "10000000-20000000", label: "₹1 – 2 Cr" },
  { value: "20000000-35000000", label: "₹2 – 3.5 Cr" },
  { value: "35000000-100000000", label: "₹3.5 Cr+" },
];

export function SearchBar({ compact = false }: { compact?: boolean }) {
  const router = useRouter();
  const [transaction, setTransaction] = useState("");
  const [propertyType, setPropertyType] = useState("");
  const [city, setCity] = useState("");
  const [budget, setBudget] = useState("");

  function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    const params = new URLSearchParams();
    if (transaction) params.set("transaction", transaction);
    if (propertyType) params.set("category", propertyType);
    if (city) params.set("city", city);
    if (budget) {
      const [min, max] = budget.split("-");
      if (min) params.set("minPrice", min);
      if (max) params.set("maxPrice", max);
    }
    router.push(`/properties${params.toString() ? `?${params.toString()}` : ""}`);
  }

  const fieldClass =
    "h-12 w-full rounded-xl border border-white/15 bg-white/10 px-4 text-sm text-white outline-none transition focus:border-gold focus:bg-white/15";

  return (
    <form
      onSubmit={onSubmit}
      className={`rounded-2xl border border-white/15 bg-navy/70 p-3 shadow-[0_30px_80px_-30px_rgba(0,0,0,0.8)] backdrop-blur-md ${
        compact ? "" : "lg:p-4"
      }`}
      aria-label="Property search"
    >
      <div className="grid gap-3 lg:grid-cols-[1fr_1fr_1fr_1fr_auto]">
        <label className="block">
          <span className="mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-gold">
            Transaction
          </span>
          <select
            value={transaction}
            onChange={(event) => setTransaction(event.target.value)}
            className={fieldClass}
          >
            {TRANSACTIONS.map((option) => (
              <option key={option.value} value={option.value} className="text-navy">
                {option.label}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-gold">
            Property type
          </span>
          <select
            value={propertyType}
            onChange={(event) => setPropertyType(event.target.value)}
            className={fieldClass}
          >
            {PROPERTY_TYPES.filter((option) => option.label).map((option) => (
              <option key={option.value} value={option.value} className="text-navy">
                {option.label}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-gold">
            Location
          </span>
          <select value={city} onChange={(event) => setCity(event.target.value)} className={fieldClass}>
            <option value="" className="text-navy">
              Any location
            </option>
            {NCR_CITIES.map((option) => (
              <option key={option} value={option} className="text-navy">
                {option}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-gold">
            Budget
          </span>
          <select value={budget} onChange={(event) => setBudget(event.target.value)} className={fieldClass}>
            {BUDGETS.map((option) => (
              <option key={option.value} value={option.value} className="text-navy">
                {option.label}
              </option>
            ))}
          </select>
        </label>

        <div className="flex items-end">
          <button
            type="submit"
            className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gold px-6 text-sm font-semibold text-navy transition-colors hover:bg-gold-soft focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-navy lg:w-auto"
          >
            <Search className="h-4 w-4" aria-hidden />
            Search
          </button>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2 px-1 text-xs text-white/60">
        <MapPin className="h-3.5 w-3.5 text-gold" aria-hidden />
        <span>Popular:</span>
        {["Sector 150, Noida", "Gaur City, Greater Noida", "Golfshire, Gurugram", "Dwarka"].map(
          (spot) => (
            <button
              key={spot}
              type="button"
              onClick={() => router.push(`/properties?keyword=${encodeURIComponent(spot)}`)}
              className="rounded-full border border-white/15 px-2.5 py-1 transition-colors hover:border-gold hover:text-gold"
            >
              {spot}
            </button>
          ),
        )}
      </div>
    </form>
  );
}
