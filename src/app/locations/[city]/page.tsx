import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MapPin } from "lucide-react";
import { PropertyCard } from "@/components/property/property-card";
import { listProperties, listSectors } from "@/lib/repo";
import { NCR_CITIES } from "@/lib/types";

export const dynamic = "force-dynamic";

function resolveCity(slug: string): string | null {
  const normalised = slug.toLowerCase().replace(/\s+/g, "-");
  const match = NCR_CITIES.find(
    (city) => city.toLowerCase().replace(/\s+/g, "-") === normalised,
  );
  if (match) return match;
  const known = [
    "Greater Faridabad",
    "New Gurgaon",
    "South Delhi",
    "Indirapuram",
    "Greater Noida",
  ];
  const extra = known.find((city) => city.toLowerCase().replace(/\s+/g, "-") === normalised);
  return extra ?? null;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ city: string }>;
}): Promise<Metadata> {
  const { city: slug } = await params;
  const city = resolveCity(slug);
  if (!city) return { title: "Location not found" };
  return {
    title: `Property in ${city} — flats, builder floors and commercial`,
    description: `Browse verified property listings in ${city} for sale and rent — apartments, builder floors, villas, plots and commercial space, with broker-verified details.`,
  };
}

export default async function CityPage({ params }: { params: Promise<{ city: string }> }) {
  const { city: slug } = await params;
  const city = resolveCity(slug);
  if (!city) notFound();

  const [result, sectors] = await Promise.all([
    listProperties({ city, pageSize: 12, sort: "featured" }),
    listSectors(city),
  ]);

  return (
    <div className="section py-12">
      <nav className="text-xs text-muted-foreground" aria-label="Breadcrumb">
        <Link href="/" className="hover:text-navy">
          Home
        </Link>
        <span className="mx-2">/</span>
        <Link href="/locations" className="hover:text-navy">
          Locations
        </Link>
        <span className="mx-2">/</span>
        <span className="text-navy">{city}</span>
      </nav>

      <header className="mt-5 max-w-2xl">
        <p className="eyebrow flex items-center gap-1.5">
          <MapPin className="h-3.5 w-3.5" aria-hidden /> Delhi NCR
        </p>
        <h1 className="heading-xl mt-3">Property in {city}</h1>
        <p className="mt-4 text-muted-foreground">
          {result.total} active {result.total === 1 ? "listing" : "listings"} in {city}. Every
          property is verified with the owner or developer before it is published, and site visits
          are arranged by our broker team.
        </p>
      </header>

      {sectors.length ? (
        <section className="mt-8">
          <h2 className="font-display text-lg font-semibold text-navy">Popular sectors</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {sectors.map((sector) => (
              <Link
                key={sector}
                href={`/properties?city=${encodeURIComponent(city)}&sector=${encodeURIComponent(sector)}`}
                className="rounded-full border border-border bg-white px-4 py-2 text-sm text-navy transition-colors hover:border-gold"
              >
                {sector}
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      <section className="mt-10">
        {result.items.length ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {result.items.map((property) => (
              <PropertyCard key={property.id} property={property} />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-border bg-white p-12 text-center">
            <p className="font-display text-lg font-semibold text-navy">
              No live listings in {city} yet
            </p>
            <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
              A large part of our inventory is shared privately after an owner signs up with us.
              Tell us your requirement and we will send matching options.
            </p>
            <Link
              href="/contact"
              className="mt-5 inline-flex h-11 items-center justify-center rounded-full bg-navy px-6 text-sm font-semibold text-white hover:bg-navy-soft"
            >
              Share your requirement
            </Link>
          </div>
        )}
      </section>

      <div className="mt-10 flex flex-wrap gap-2">
        <Link
          href={`/properties?city=${encodeURIComponent(city)}`}
          className="inline-flex h-11 items-center justify-center rounded-full border border-navy/20 px-5 text-sm font-medium text-navy hover:border-navy"
        >
          All {city} listings
        </Link>
        <Link
          href={`/properties?city=${encodeURIComponent(city)}&transaction=rent`}
          className="inline-flex h-11 items-center justify-center rounded-full border border-navy/20 px-5 text-sm font-medium text-navy hover:border-navy"
        >
          {city} rentals
        </Link>
        <Link
          href={`/properties?city=${encodeURIComponent(city)}&category=builder-floor`}
          className="inline-flex h-11 items-center justify-center rounded-full border border-navy/20 px-5 text-sm font-medium text-navy hover:border-navy"
        >
          Builder floors in {city}
        </Link>
      </div>
    </div>
  );
}
