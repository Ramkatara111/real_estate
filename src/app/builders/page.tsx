import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, MapPin } from "lucide-react";
import { listBuilders, listProperties } from "@/lib/repo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Builders & developers in Delhi NCR",
  description:
    "Profiles of reputed developers across Delhi NCR — DLF, Gaurs, ATS, M3M, Godrej Properties, Eldeco, Mahagun, County Group and independent operators.",
};

export default async function BuildersPage() {
  const [builders, properties] = await Promise.all([
    listBuilders(),
    listProperties({ pageSize: 500 }),
  ]);

  const counts = new Map<string, number>();
  for (const property of properties.items) {
    if (property.builderId) {
      counts.set(property.builderId, (counts.get(property.builderId) ?? 0) + 1);
    }
  }

  return (
    <div className="section py-12">
      <header className="max-w-3xl">
        <p className="eyebrow">Developers</p>
        <h1 className="heading-xl mt-3">Builders & developers we work with</h1>
        <p className="mt-4 text-muted-foreground">
          These are informational profiles of reputed developers with active NCR projects, plus the
          independent operators and builder-floor developers we source inventory from. Inclusion
          here does not imply an authorised sales mandate, endorsement or partnership — availability
          and pricing are confirmed with the developer before publication.
        </p>
      </header>

      <div className="mt-10 grid gap-6 md:grid-cols-2">
        {builders.map((builder) => (
          <article key={builder.id} className="card-surface flex flex-col p-6">
            <div className="flex items-start gap-4">
              <span className="flex h-14 w-14 items-center justify-center rounded-xl bg-navy font-display text-base font-semibold text-gold">
                {builder.logo}
              </span>
              <div className="min-w-0">
                <h2 className="font-display text-xl font-semibold text-navy">{builder.name}</h2>
                <p className="mt-1 flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground">
                  <MapPin className="h-3.5 w-3.5 text-gold" aria-hidden />
                  {builder.locations.join(", ")}
                </p>
              </div>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{builder.description}</p>

            {builder.projects.length ? (
              <ul className="mt-4 space-y-1.5 text-sm text-navy">
                {builder.projects.slice(0, 3).map((project) => (
                  <li key={project.name} className="flex justify-between gap-3">
                    <span>{project.name}</span>
                    <span className="text-muted-foreground">{project.city}</span>
                  </li>
                ))}
              </ul>
            ) : null}

            <div className="mt-5 flex items-center justify-between border-t border-border pt-4">
              <span className="text-sm text-muted-foreground">
                {counts.get(builder.id) ?? 0} listings on site
              </span>
              <Link
                href={`/builders/${builder.slug}`}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy hover:text-gold"
              >
                View profile <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
