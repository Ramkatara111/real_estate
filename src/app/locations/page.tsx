import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { listCitiesWithCounts, listProperties } from "@/lib/repo";
import { NCR_CITIES } from "@/lib/types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Property locations across Delhi NCR",
  description:
    "Explore property listings by location across Delhi, Noida, Greater Noida, Gurugram, Ghaziabad, Faridabad, Dwarka and more.",
};

export default async function LocationsPage() {
  const [counts, total] = await Promise.all([listCitiesWithCounts(), listProperties({ pageSize: 1 })]);
  const countFor = (city: string) => counts.find((entry) => entry.city === city)?.count ?? 0;

  return (
    <div className="section py-12">
      <header className="max-w-2xl">
        <p className="eyebrow">Delhi NCR</p>
        <h1 className="heading-xl mt-3">Property by location</h1>
        <p className="mt-4 text-muted-foreground">
          Our desk covers {total.total} published listings across {NCR_CITIES.length} NCR markets.
          Pick a city or locality to see what is live right now.
        </p>
      </header>

      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {NCR_CITIES.map((city) => (
          <Link
            key={city}
            href={`/locations/${city.toLowerCase().replace(/\s+/g, "-")}`}
            className="card-surface group flex items-center justify-between p-6 transition-colors hover:border-gold"
          >
            <div>
              <h2 className="font-display text-xl font-semibold text-navy">{city}</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {countFor(city)} active {countFor(city) === 1 ? "listing" : "listings"}
              </p>
            </div>
            <ArrowRight className="h-5 w-5 text-gold transition-transform group-hover:translate-x-1" aria-hidden />
          </Link>
        ))}
      </div>
    </div>
  );
}
