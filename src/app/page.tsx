import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Hero } from "@/components/sections/hero";
import { FeaturedProperties } from "@/components/sections/featured-properties";
import {
  BuildersSection,
  CtaBand,
  LocationsSection,
  WhyUsSection,
} from "@/components/sections/home-sections";
import { listBuilders, listCitiesWithCounts, listProperties } from "@/lib/repo";
import { getSettings } from "@/lib/auth";
import { CATEGORY_LABELS, RESIDENTIAL_CATEGORIES, COMMERCIAL_CATEGORIES } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [featured, locations, builders, settings] = await Promise.all([
    listProperties({ sort: "featured", pageSize: 9 }),
    listCitiesWithCounts(),
    listBuilders(),
    getSettings(),
  ]);

  return (
    <>
      <Hero />

      <section className="border-b border-border bg-white py-10">
        <div className="section grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { value: "6+", label: "NCR sub-markets covered" },
            { value: "24/7", label: "Enquiry and call-back support" },
            { value: "1 desk", label: "Verification, negotiation and site visits" },
            { value: "0", label: "Direct owner contacts published" },
          ].map((stat) => (
            <div key={stat.label} className="text-center">
              <p className="font-display text-3xl font-semibold text-navy">{stat.value}</p>
              <p className="mt-1 text-sm text-muted-foreground">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      <LocationsSection locations={locations.slice(0, 6)} />

      <FeaturedProperties properties={featured.items} />

      <section className="bg-cream py-20">
        <div className="section">
          <div className="max-w-2xl">
            <p className="eyebrow">Browse by category</p>
            <h2 className="heading-xl mt-3">What are you looking for?</h2>
          </div>

          <div className="mt-10 grid gap-8 lg:grid-cols-2">
            <CategoryGroup
              title="Residential"
              items={RESIDENTIAL_CATEGORIES.map((category) => ({
                label: CATEGORY_LABELS[category],
                href: `/properties?category=${category}`,
              }))}
            />
            <CategoryGroup
              title="Commercial"
              items={COMMERCIAL_CATEGORIES.map((category) => ({
                label: CATEGORY_LABELS[category],
                href: `/properties?category=${category}`,
              }))}
            />
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[
              { label: "New projects", href: "/properties?category=apartment&possession=under-construction" },
              { label: "Resale properties", href: "/properties?source=owner" },
              { label: "Ready to move", href: "/properties?possession=ready-to-move" },
              { label: "Under construction", href: "/properties?possession=under-construction" },
              { label: "Rental properties", href: "/properties?transaction=rent" },
              { label: "Lease properties", href: "/properties?transaction=lease" },
            ].map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className="group flex items-center justify-between rounded-xl border border-border bg-white px-5 py-4 text-sm font-medium text-navy transition-colors hover:border-gold"
              >
                {item.label}
                <ArrowRight className="h-4 w-4 text-gold transition-transform group-hover:translate-x-1" aria-hidden />
              </Link>
            ))}
          </div>
        </div>
      </section>

      <BuildersSection builders={builders} />

      <WhyUsSection />

      <CtaBand whatsapp={settings.whatsapp} />
    </>
  );
}

function CategoryGroup({
  title,
  items,
}: {
  title: string;
  items: { label: string; href: string }[];
}) {
  return (
    <div>
      <h3 className="font-display text-xl font-semibold text-navy">{title}</h3>
      <ul className="mt-4 grid gap-2 sm:grid-cols-2">
        {items.map((item) => (
          <li key={item.href}>
            <Link
              href={item.href}
              className="group flex items-center justify-between rounded-xl border border-border bg-white px-4 py-3 text-sm text-navy transition-colors hover:border-gold"
            >
              {item.label}
              <ArrowRight className="h-4 w-4 text-gold transition-transform group-hover:translate-x-1" aria-hidden />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
