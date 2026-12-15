"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, ShieldCheck, KeyRound, MapPinned } from "lucide-react";
import { SearchBar } from "@/components/property/search-bar";
import { IMAGE_LIBRARY } from "@/lib/db/seed";

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: (delay = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] as const },
  }),
};

export function Hero() {
  return (
    <section className="relative isolate overflow-hidden bg-navy">
      <Image
        src={IMAGE_LIBRARY.hero}
        alt="Luxury apartments in the Delhi NCR region"
        fill
        priority
        sizes="100vw"
        className="object-cover opacity-45"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-navy/85 via-navy/70 to-navy/95" />

      <div className="section relative py-20 sm:py-28 lg:py-32">
        <motion.div
          initial="hidden"
          animate="visible"
          variants={fadeUp}
          className="max-w-3xl"
        >
          <p className="eyebrow">Independent brokerage · Delhi NCR</p>
          <h1 className="mt-4 font-display text-4xl leading-[1.08] font-semibold text-white sm:text-5xl lg:text-6xl">
            Find Your Perfect Property in Delhi NCR
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-white/75 sm:text-lg">
            Discover premium residences, exclusive builder floors, and commercial properties across
            Delhi, Noida, Gurugram and Greater NCR.
          </p>
        </motion.div>

        <motion.div
          initial="hidden"
          animate="visible"
          variants={fadeUp}
          custom={0.15}
          className="mt-10 max-w-5xl"
        >
          <SearchBar />
        </motion.div>

        <motion.div
          initial="hidden"
          animate="visible"
          variants={fadeUp}
          custom={0.25}
          className="mt-8 flex flex-wrap items-center gap-3"
        >
          <Link
            href="/properties"
            className="inline-flex h-12 items-center gap-2 rounded-full bg-white px-6 text-sm font-semibold text-navy transition-colors hover:bg-cream"
          >
            Explore Properties <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
          <Link
            href="/list-your-property"
            className="inline-flex h-12 items-center rounded-full border border-white/30 px-6 text-sm font-semibold text-white transition-colors hover:border-gold hover:text-gold"
          >
            List Your Property
          </Link>
          <Link
            href="/contact"
            className="inline-flex h-12 items-center rounded-full border border-white/30 px-6 text-sm font-semibold text-white transition-colors hover:border-gold hover:text-gold"
          >
            Talk to an Expert
          </Link>
        </motion.div>

        <motion.ul
          initial="hidden"
          animate="visible"
          variants={fadeUp}
          custom={0.35}
          className="mt-12 grid gap-4 border-t border-white/10 pt-8 sm:grid-cols-3"
        >
          {[
            { icon: ShieldCheck, title: "Verified information", copy: "Every listing checked with the owner or builder before it goes live." },
            { icon: KeyRound, title: "Private access", copy: "Builder and owner contacts stay with the brokerage — never published." },
            { icon: MapPinned, title: "Site visits", copy: "We schedule the visit and brief you before you walk in." },
          ].map((item) => (
            <li key={item.title} className="flex gap-3">
              <item.icon className="mt-0.5 h-5 w-5 shrink-0 text-gold" aria-hidden />
              <div>
                <p className="text-sm font-semibold text-white">{item.title}</p>
                <p className="mt-1 text-sm text-white/60">{item.copy}</p>
              </div>
            </li>
          ))}
        </motion.ul>
      </div>
    </section>
  );
}
