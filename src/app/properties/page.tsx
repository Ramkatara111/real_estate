import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { SearchX } from "lucide-react";
import { PropertyCard } from "@/components/property/property-card";
import { FiltersPanel, SortSelect } from "@/components/property/filters-panel";
import { listBuilders, listLocalities, listProperties, listSectors } from "@/lib/repo";
import { CATEGORY_LABELS, type PropertyCategory } from "@/lib/types";

export const dynamic = "force-dynamic";

type SearchParams = Record<string, string | string[] | undefined>;

function first(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] ?? "";
  return value ?? "";
}

function toNumber(value: string): number | undefined {
  if (!value) return undefined;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
}

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}): Promise<Metadata> {
  const params = await searchParams;
  const city = first(params.city);
  const category = first(params.category);
  const transaction = first(params.transaction);
  const bits = [
    city,
    category ? CATEGORY_LABELS[category as PropertyCategory] : "",
    transaction === "buy" ? "for sale" : transaction === "rent" ? "for rent" : "",
  ].filter(Boolean);
  const label = bits.length ? bits.join(" ") : "Delhi NCR";
  return {
    title: `Property listings — ${label}`,
    description:
      "Browse verified residential, commercial and builder-floor listings across Delhi NCR with pricing, possession details and site-visit support.",
  };
}

export default async function PropertiesPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const city = first(params.city);
  const page = toNumber(first(params.page)) ?? 1;

  const [result, sectors, localities, builders] = await Promise.all([
    listProperties({
      city: city || undefined,
      sector: first(params.sector) || undefined,
      locality: first(params.locality) || undefined,
      category: first(params.category) || undefined,
      transaction: first(params.transaction) || undefined,
      propertyType: first(params.propertyType) || undefined,
      bhk: first(params.bhk) || undefined,
      minPrice: toNumber(first(params.minPrice)),
      maxPrice: toNumber(first(params.maxPrice)),
      minArea: toNumber(first(params.minArea)),
      maxArea: toNumber(first(params.maxArea)),
      possession: first(params.possession) || undefined,
      furnishing: first(params.furnishing) || undefined,
      builder: first(params.builder) || undefined,
      keyword: first(params.keyword) || undefined,
      source: first(params.source) || undefined,
      sort: first(params.sort) || undefined,
      page,
      pageSize: 9,
    }),
    listSectors(city || undefined),
    listLocalities(city || undefined),
    listBuilders(),
  ]);

  const queryString = new URLSearchParams(
    Object.entries(params).filter(([, value]) => first(value) !== "") as [string, string][],
  ).toString();

  return (
    <div className="section py-10">
      <nav className="text-xs text-muted-foreground" aria-label="Breadcrumb">
        <Link href="/" className="hover:text-navy">
          Home
        </Link>
        <span className="mx-2">/</span>
        <span className="text-navy">Properties</span>
      </nav>

      <header className="mt-4 max-w-3xl">
        <h1 className="heading-xl">
          {city ? `Property in ${city}` : "Property listings across Delhi NCR"}
        </h1>
        <p className="mt-3 text-muted-foreground">
          {result.total} {result.total === 1 ? "listing" : "listings"} matched. Every property is
          coordinated by our broker team — send an enquiry and we will verify availability, price
          and possession before you visit.
        </p>
      </header>

      <div className="mt-8 grid gap-6 lg:grid-cols-[280px_1fr]">
        <Suspense fallback={<div className="h-96 animate-pulse rounded-2xl bg-muted" />}>
          <FiltersPanel
            sectors={sectors}
            localities={localities}
            builders={builders.map((builder) => ({ id: builder.id, name: builder.name }))}
          />
        </Suspense>

        <div>
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-muted-foreground">
              Showing {result.items.length ? (result.page - 1) * result.pageSize + 1 : 0}–
              {(result.page - 1) * result.pageSize + result.items.length} of {result.total}
            </p>
            <Suspense fallback={null}>
              <SortSelect />
            </Suspense>
          </div>

          {result.items.length ? (
            <>
              <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {result.items.map((property) => (
                  <PropertyCard key={property.id} property={property} />
                ))}
              </div>

              {result.pageCount > 1 ? (
                <nav className="mt-10 flex items-center justify-center gap-2" aria-label="Pagination">
                  {Array.from({ length: result.pageCount }, (_, index) => index + 1).map((pageNumber) => {
                    const nextParams = new URLSearchParams(queryString);
                    nextParams.set("page", String(pageNumber));
                    const isActive = pageNumber === result.page;
                    return (
                      <Link
                        key={pageNumber}
                        href={`/properties?${nextParams.toString()}`}
                        aria-current={isActive ? "page" : undefined}
                        className={`flex h-10 w-10 items-center justify-center rounded-lg border text-sm font-medium transition-colors ${
                          isActive
                            ? "border-navy bg-navy text-white"
                            : "border-border bg-white text-navy hover:border-navy/40"
                        }`}
                      >
                        {pageNumber}
                      </Link>
                    );
                  })}
                </nav>
              ) : null}
            </>
          ) : (
            <div className="card-surface flex flex-col items-center gap-3 p-12 text-center">
              <SearchX className="h-8 w-8 text-gold" aria-hidden />
              <h2 className="font-display text-xl font-semibold text-navy">No properties match</h2>
              <p className="max-w-md text-sm text-muted-foreground">
                Adjust your filters, or tell our team what you are looking for — most owner and
                builder inventory is only shared privately.
              </p>
              <Link
                href="/contact"
                className="mt-2 inline-flex h-11 items-center rounded-full bg-navy px-6 text-sm font-semibold text-white hover:bg-navy-soft"
              >
                Share your requirement
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
