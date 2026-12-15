"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { PropertyCard } from "@/components/property/property-card";
import type { Property } from "@/lib/types";

const TABS = [
  { id: "all", label: "All" },
  { id: "buy", label: "Buy" },
  { id: "rent", label: "Rent" },
  { id: "residential", label: "Residential" },
  { id: "commercial", label: "Commercial" },
  { id: "builder-floor", label: "Builder Floors" },
];

export function FeaturedProperties({ properties }: { properties: Property[] }) {
  const [tab, setTab] = useState("all");

  const visible = useMemo(() => {
    switch (tab) {
      case "buy":
        return properties.filter((property) => property.transaction === "buy");
      case "rent":
        return properties.filter((property) => property.transaction === "rent");
      case "residential":
        return properties.filter((property) => property.propertyType === "residential");
      case "commercial":
        return properties.filter((property) => property.propertyType === "commercial");
      case "builder-floor":
        return properties.filter((property) => property.category === "builder-floor");
      default:
        return properties;
    }
  }, [properties, tab]);

  return (
    <section className="section py-20">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="eyebrow">Curated inventory</p>
          <h2 className="heading-xl mt-3">Featured Properties</h2>
          <p className="mt-3 max-w-xl text-muted-foreground">
            A sample of the homes and commercial spaces we currently coordinate across the NCR
            region. Pricing is indicative until confirmed with the owner.
          </p>
        </div>
        <Link
          href="/properties"
          className="inline-flex items-center gap-2 text-sm font-semibold text-navy hover:text-gold"
        >
          View all listings <ArrowRight className="h-4 w-4" aria-hidden />
        </Link>
      </div>

      <div className="mt-8 flex flex-wrap gap-2" role="tablist" aria-label="Property filters">
        {TABS.map((item) => (
          <button
            key={item.id}
            role="tab"
            aria-selected={tab === item.id}
            onClick={() => setTab(item.id)}
            className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
              tab === item.id
                ? "bg-navy text-white"
                : "border border-border bg-white text-navy hover:border-navy/30"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {visible.length ? (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((property, index) => (
            <motion.div
              key={property.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.5, delay: Math.min(index, 5) * 0.06 }}
            >
              <PropertyCard property={property} />
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="mt-8 rounded-2xl border border-dashed border-border bg-white p-10 text-center">
          <p className="font-medium text-navy">No listings in this filter yet.</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Share your requirement with the brokerage and we will shortlist matching inventory.
          </p>
        </div>
      )}
    </section>
  );
}
