import type { Metadata } from "next";
import Link from "next/link";
import { getSettings } from "@/lib/auth";
import { Building2, Handshake, Search, FileCheck2, CalendarCheck, HandshakeIcon } from "lucide-react";

export const metadata: Metadata = {
  title: "About us",
  description:
    "We are an independent Delhi NCR real estate advisory and brokerage — connecting buyers and tenants with builders, developers and property owners.",
};

const PILLARS = [
  {
    icon: Building2,
    title: "Builder network",
    copy: "Regular contact with developer sales teams across Noida, Greater Noida, Gurugram, Ghaziabad and Faridabad.",
  },
  {
    icon: Handshake,
    title: "Direct owner access",
    copy: "We work directly with owners, landlords and independent builder-floor developers — often on inventory that never reaches portals.",
  },
  {
    icon: Search,
    title: "Residential & commercial expertise",
    copy: "Apartments, villas, builder floors, plots, offices, shops, showrooms and industrial properties — one desk for all of it.",
  },
  {
    icon: CalendarCheck,
    title: "Personalised advisory",
    copy: "Shortlists built around your budget, timeline and location preferences, not a generic listing feed.",
  },
  {
    icon: FileCheck2,
    title: "Transparent process",
    copy: "Verification before publication, clear pricing conversations and no hidden builder mandates behind our advice.",
  },
  {
    icon: CalendarCheck,
    title: "End-to-end support",
    copy: "From first shortlist to site visit, negotiation, documentation and closing coordination.",
  },
];

export default async function AboutPage() {
  const { brandName } = await getSettings();
  return (
    <div className="section py-12">
      <header className="max-w-3xl">
        <p className="eyebrow">About the firm</p>
        <h1 className="heading-xl mt-3">A property advisory practice, not a listing portal</h1>
        <p className="mt-4 text-muted-foreground">
          {brandName} is an independent real estate brokerage operating throughout Delhi NCR.
          We work with reputed developers, independent builder-floor operators, landlords and
          individual property owners — and we act as the mediator between them and the buyers and
          tenants we represent.
        </p>
      </header>

      <div className="mt-10 grid gap-8 lg:grid-cols-[1.2fr_1fr]">
        <div className="card-surface p-7">
          <h2 className="font-display text-xl font-semibold text-navy">How we work</h2>
          <ol className="mt-5 space-y-5">
            {[
              "You tell us your requirement — budget, locality, configuration and timeline.",
              "We shortlist verified options, including private owner and builder-floor inventory.",
              "You view the details and shortlist; we arrange the site visit at the right time.",
              "We negotiate price and terms with the owner or builder, and share everything in writing.",
              "We coordinate documentation and closing until the deal is done.",
            ].map((step, index) => (
              <li key={step} className="flex gap-4">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-navy text-sm font-medium text-gold">
                  {index + 1}
                </span>
                <p className="text-sm leading-relaxed text-muted-foreground">{step}</p>
              </li>
            ))}
          </ol>
        </div>

        <div className="card-surface bg-navy p-7 text-white">
          <h2 className="font-display text-xl font-semibold">Why owners list with us</h2>
          <ul className="mt-5 space-y-4 text-sm text-white/70">
            <li>• We price against real buyer feedback, not portals.</li>
            <li>• One desk handles enquiry, site visits and negotiation.</li>
            <li>• Serious enquiries only — we qualify before a visit is scheduled.</li>
            <li>• Your number stays private; we are the only contact the buyer sees.</li>
          </ul>
          <Link
            href="/list-your-property"
            className="mt-7 inline-flex h-11 items-center justify-center rounded-full bg-gold px-6 text-sm font-semibold text-navy hover:bg-gold-soft"
          >
            List your property
          </Link>
        </div>
      </div>

      <section className="mt-14">
        <h2 className="heading-lg">What we bring to every client</h2>
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {PILLARS.map((pillar) => (
            <div key={pillar.title} className="card-surface p-6">
              <pillar.icon className="h-6 w-6 text-gold" aria-hidden />
              <h3 className="mt-4 font-display text-lg font-semibold text-navy">{pillar.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{pillar.copy}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-14">
        <h2 className="heading-lg">Our service areas</h2>
        <div className="mt-4 flex flex-wrap gap-2">
          {[
            "Delhi",
            "Noida",
            "Greater Noida",
            "Gurugram",
            "New Gurgaon",
            "Ghaziabad",
            "Indirapuram",
            "Faridabad",
            "Greater Faridabad",
            "Dwarka",
            "South Delhi",
          ].map((city) => (
            <Link
              key={city}
              href={`/locations/${city.toLowerCase().replace(/\s+/g, "-")}`}
              className="rounded-full border border-border bg-white px-4 py-2 text-sm text-navy transition-colors hover:border-gold"
            >
              {city}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
