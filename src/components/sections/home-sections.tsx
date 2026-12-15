"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, CheckCircle2, Handshake, Sparkles, CalendarCheck, MessagesSquare, Scale } from "lucide-react";
import { IMAGE_LIBRARY } from "@/lib/db/seed";
import type { Builder } from "@/lib/types";

const LOCATION_IMAGES: Record<string, string> = {
  Noida: IMAGE_LIBRARY.noida,
  "Greater Noida": IMAGE_LIBRARY.greaterNoida,
  Gurugram: IMAGE_LIBRARY.gurugram,
  Delhi: IMAGE_LIBRARY.delhi,
  Ghaziabad: IMAGE_LIBRARY.ghaziabad,
  Faridabad: IMAGE_LIBRARY.faridabad,
};

export function LocationsSection({
  locations,
}: {
  locations: { city: string; count: number }[];
}) {
  return (
    <section className="bg-cream py-20">
      <div className="section">
        <div className="max-w-2xl">
          <p className="eyebrow">Where we operate</p>
          <h2 className="heading-xl mt-3">Featured Locations</h2>
          <p className="mt-3 text-muted-foreground">
            From Noida sectors to Gurugram golf-course addresses — a brokerage desk that works across
            the whole NCR belt.
          </p>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {locations.map((location, index) => (
            <motion.div
              key={location.city}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.5, delay: index * 0.06 }}
            >
              <Link
                href={`/locations/${location.city.toLowerCase().replace(/\s+/g, "-")}`}
                className="group relative block aspect-[4/3] overflow-hidden rounded-2xl bg-navy"
              >
                <Image
                  src={LOCATION_IMAGES[location.city] ?? IMAGE_LIBRARY.noida}
                  alt={`${location.city} properties`}
                  fill
                  sizes="(max-width: 640px) 100vw, 33vw"
                  className="object-cover opacity-80 transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-navy via-navy/40 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-5">
                  <p className="font-display text-xl font-semibold text-white">{location.city}</p>
                  <p className="mt-0.5 text-xs text-white/65">
                    {location.count} active {location.count === 1 ? "listing" : "listings"}
                  </p>
                  <span className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-gold">
                    Explore properties <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden />
                  </span>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function BuildersSection({ builders }: { builders: Builder[] }) {
  return (
    <section className="section py-20">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="eyebrow">Developers we work with</p>
          <h2 className="heading-xl mt-3">Top Builders & Developers</h2>
          <p className="mt-3 max-w-2xl text-muted-foreground">
            Profiles of reputed developers with active projects across Delhi NCR. Profiles are
            informational and do not imply an official mandate, authorisation or partnership.
          </p>
        </div>
        <Link
          href="/builders"
          className="inline-flex items-center gap-2 text-sm font-semibold text-navy hover:text-gold"
        >
          All builders <ArrowRight className="h-4 w-4" aria-hidden />
        </Link>
      </div>

      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {builders.map((builder, index) => (
          <motion.div
            key={builder.id}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.45, delay: index * 0.04 }}
          >
            <Link
              href={`/builders/${builder.slug}`}
              className="card-surface group flex h-full flex-col p-5 transition-colors hover:border-gold/60"
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-navy font-display text-sm font-semibold text-gold">
                {builder.logo}
              </span>
              <p className="mt-4 font-display text-base font-semibold text-navy">{builder.name}</p>
              <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                {builder.locations.slice(0, 3).join(", ")}
              </p>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-gold opacity-0 transition-opacity group-hover:opacity-100">
                View profile <ArrowRight className="h-3.5 w-3.5" aria-hidden />
              </span>
            </Link>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

const REASONS = [
  {
    icon: Handshake,
    title: "Direct builder connections",
    copy: "We work with developer sales desks and project teams across the NCR region.",
  },
  {
    icon: Sparkles,
    title: "Exclusive resale access",
    copy: "Off-market resale, builder floors and independent inventory that never reaches portals.",
  },
  {
    icon: CheckCircle2,
    title: "Verified details",
    copy: "Area, configuration, price and possession are checked with the owner before listing.",
  },
  {
    icon: Scale,
    title: "Negotiation support",
    copy: "We put our relationship on the table to get you a fair price and clean terms.",
  },
  {
    icon: MessagesSquare,
    title: "Personalised shortlists",
    copy: "Tell us your budget, lifestyle and timeline — we curate rather than spam.",
  },
  {
    icon: CalendarCheck,
    title: "Site visit coordination",
    copy: "Visits scheduled around the builder or owner's calendar, with context before you go.",
  },
];

export function WhyUsSection() {
  return (
    <section className="bg-navy py-20 text-white">
      <div className="section">
        <div className="max-w-2xl">
          <p className="eyebrow">Why choose us</p>
          <h2 className="mt-3 font-display text-3xl leading-tight font-semibold sm:text-4xl">
            A brokerage that works for you, not for the listing
          </h2>
          <p className="mt-4 text-white/65">
            We are a mediation and advisory practice. Everything on this site exists to get you to
            the right property, with the right information, at the right price.
          </p>
        </div>

        <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {REASONS.map((reason, index) => (
            <motion.div
              key={reason.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.5, delay: index * 0.05 }}
              className="border-t border-white/12 pt-5"
            >
              <reason.icon className="h-6 w-6 text-gold" aria-hidden />
              <h3 className="mt-4 font-display text-lg font-semibold">{reason.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-white/65">{reason.copy}</p>
            </motion.div>
          ))}
        </div>

        <div className="mt-12 rounded-2xl border border-white/10 bg-white/5 p-6 sm:p-8">
          <p className="text-sm text-white/70">
            <span className="font-semibold text-gold">End to end:</span> search and shortlisting,
            verification with the owner, negotiation on price and terms, site visit scheduling,
            document review and closing coordination — handled by one broker.
          </p>
        </div>
      </div>
    </section>
  );
}

export function CtaBand({ whatsapp }: { whatsapp: string }) {
  return (
    <section className="bg-cream py-20">
      <div className="section">
        <div className="card-surface overflow-hidden bg-navy p-8 text-white sm:p-12">
          <div className="grid gap-8 lg:grid-cols-[1.3fr_auto] lg:items-center">
            <div>
              <p className="eyebrow">Let&apos;s talk property</p>
              <h2 className="mt-3 font-display text-3xl leading-tight font-semibold sm:text-4xl">
                Looking for Your Dream Property?
              </h2>
              <p className="mt-4 max-w-xl text-white/70">
                Let our real estate experts help you find the right property at the right price.
                Share your requirement and we will come back with verified options within one
                working day.
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
              <Link
                href="/contact"
                className="inline-flex h-12 items-center justify-center rounded-full bg-gold px-7 text-sm font-semibold text-navy transition-colors hover:bg-gold-soft"
              >
                Contact Us
              </Link>
              <a
                href={`https://wa.me/${whatsapp.replace(/\D/g, "")}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-12 items-center justify-center rounded-full border border-white/25 px-7 text-sm font-semibold text-white transition-colors hover:border-gold hover:text-gold"
              >
                WhatsApp Us
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
