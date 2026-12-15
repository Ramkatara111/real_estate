import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, MapPin } from "lucide-react";
import { PropertyCard } from "@/components/property/property-card";
import { getBuilderBySlug, listBuilders, listProperties } from "@/lib/repo";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const builder = await getBuilderBySlug(slug);
  if (!builder) return { title: "Builder not found" };
  return {
    title: `${builder.name} — projects and listings in Delhi NCR`,
    description: builder.description.slice(0, 160),
  };
}

export default async function BuilderProfilePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const builder = await getBuilderBySlug(slug);
  if (!builder) notFound();

  const [listings, builders] = await Promise.all([
    listProperties({ builder: builder.id, pageSize: 9 }),
    listBuilders(),
  ]);

  return (
    <div className="section py-12">
      <nav className="text-xs text-muted-foreground" aria-label="Breadcrumb">
        <Link href="/" className="hover:text-navy">
          Home
        </Link>
        <span className="mx-2">/</span>
        <Link href="/builders" className="hover:text-navy">
          Builders
        </Link>
        <span className="mx-2">/</span>
        <span className="text-navy">{builder.name}</span>
      </nav>

      <header className="mt-5 flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
        <div className="max-w-2xl">
          <div className="flex items-center gap-4">
            <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-navy font-display text-lg font-semibold text-gold">
              {builder.logo}
            </span>
            <div>
              <h1 className="heading-lg">{builder.name}</h1>
              <p className="mt-1 flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground">
                <MapPin className="h-3.5 w-3.5 text-gold" aria-hidden />
                {builder.locations.join(" · ")}
                {builder.established ? ` · Est. ${builder.established}` : ""}
              </p>
            </div>
          </div>
          <p className="mt-5 leading-relaxed text-muted-foreground">{builder.description}</p>
          <p className="mt-4 rounded-lg border border-gold/40 bg-cream/70 p-3 text-xs text-navy">
            {builder.affiliationNote}
          </p>
        </div>

        <div className="card-surface w-full p-6 lg:w-80">
          <h2 className="font-display text-lg font-semibold text-navy">Talk to a broker</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Ask for current availability, revised pricing and site visit slots.
          </p>
          <Link
            href={`/contact?subject=${encodeURIComponent(`Inquiry about ${builder.name}`)}`}
            className="mt-4 inline-flex h-11 w-full items-center justify-center rounded-full bg-navy text-sm font-semibold text-white hover:bg-navy-soft"
          >
            Enquire now
          </Link>
        </div>
      </header>

      {builder.projects.length ? (
        <section className="mt-12">
          <h2 className="heading-lg">Projects</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {builder.projects.map((project) => (
              <div key={project.name} className="card-surface p-5">
                <h3 className="font-display text-base font-semibold text-navy">{project.name}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{project.city}</p>
                <dl className="mt-4 space-y-1.5 text-sm">
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">Configurations</dt>
                    <dd className="text-navy">{project.configuration}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">Possession</dt>
                    <dd className="text-navy">{project.possession}</dd>
                  </div>
                </dl>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      <section className="mt-12">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 className="heading-lg">Available listings</h2>
          <Link href={`/properties?builder=${builder.id}`} className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy hover:text-gold">
            See all {listings.total} <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </div>
        {listings.items.length ? (
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {listings.items.map((property) => (
              <PropertyCard key={property.id} property={property} />
            ))}
          </div>
        ) : (
          <div className="mt-6 rounded-2xl border border-dashed border-border bg-white p-10 text-center">
            <p className="font-medium text-navy">No published listings right now</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Inventory changes regularly — share your requirement and we will match it.
            </p>
          </div>
        )}
      </section>

      <section className="mt-14">
        <h2 className="heading-lg">Other developers</h2>
        <div className="mt-4 flex flex-wrap gap-2">
          {builders
            .filter((item) => item.id !== builder.id)
            .map((item) => (
              <Link
                key={item.id}
                href={`/builders/${item.slug}`}
                className="rounded-full border border-border bg-white px-4 py-2 text-sm text-navy transition-colors hover:border-gold"
              >
                {item.name}
              </Link>
            ))}
        </div>
      </section>
    </div>
  );
}
