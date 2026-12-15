import Link from "next/link";
import { Phone, Mail, MapPin, Clock } from "lucide-react";
import type { AdminSettings } from "@/lib/types";

const COLUMNS = [
  {
    title: "Browse",
    links: [
      { label: "Flats for sale", href: "/properties?transaction=buy" },
      { label: "Flats for rent", href: "/properties?transaction=rent" },
      { label: "Commercial", href: "/properties?propertyType=commercial" },
      { label: "Builder floors", href: "/properties?category=builder-floor" },
      { label: "New projects", href: "/properties?category=apartment" },
    ],
  },
  {
    title: "Locations",
    links: [
      { label: "Noida", href: "/locations/noida" },
      { label: "Greater Noida", href: "/locations/greater-noida" },
      { label: "Gurugram", href: "/locations/gurugram" },
      { label: "Delhi", href: "/locations/delhi" },
      { label: "Ghaziabad", href: "/locations/ghaziabad" },
      { label: "Faridabad", href: "/locations/faridabad" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About us", href: "/about" },
      { label: "Our builders", href: "/builders" },
      { label: "List your property", href: "/list-your-property" },
      { label: "Contact", href: "/contact" },
      { label: "Broker dashboard", href: "/admin" },
    ],
  },
];

export function SiteFooter({ settings }: { settings: AdminSettings }) {
  return (
    <footer className="bg-navy text-white/80">
      <div className="section grid gap-10 py-16 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-gold/50 font-display text-lg text-gold">
              SR
            </span>
            <span className="font-display text-xl font-semibold text-white">{settings.brandName}</span>
          </div>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/65">
            Independent real estate advisory and brokerage across Delhi NCR. We connect buyers and
            tenants with builders, developers and owners, then handle verification, site visits,
            negotiation and closing.
          </p>
          <ul className="mt-6 space-y-3 text-sm">
            <li className="flex items-start gap-3">
              <Phone className="mt-0.5 h-4 w-4 shrink-0 text-gold" aria-hidden />
              <a href={`tel:${settings.phone.replace(/\s/g, "")}`} className="hover:text-gold">
                {settings.phone}
              </a>
            </li>
            <li className="flex items-start gap-3">
              <Mail className="mt-0.5 h-4 w-4 shrink-0 text-gold" aria-hidden />
              <a href={`mailto:${settings.email}`} className="hover:text-gold">
                {settings.email}
              </a>
            </li>
            <li className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold" aria-hidden />
              <span>{settings.address}</span>
            </li>
            <li className="flex items-start gap-3">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-gold" aria-hidden />
              <span>{settings.officeHours}</span>
            </li>
          </ul>
        </div>

        {COLUMNS.map((column) => (
          <div key={column.title}>
            <h3 className="font-display text-base font-semibold text-white">{column.title}</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {column.links.map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className="transition-colors hover:text-gold">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="border-t border-white/10">
        <div className="section flex flex-col gap-3 py-6 text-xs text-white/55 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} {settings.brandName}. All rights reserved.</p>
          <p>
            Listing data on this site is sample data for demonstration and is not a confirmed
            offer. Availability and pricing are verified before publication.
          </p>
        </div>
      </div>
    </footer>
  );
}
