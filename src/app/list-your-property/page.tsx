import type { Metadata } from "next";
import { ShieldCheck, ClipboardCheck, Home, PhoneCall } from "lucide-react";
import Link from "next/link";
import { getCurrentUser, getSettings } from "@/lib/auth";
import { PropertyForm } from "@/components/property/property-form";
import { submitOwnerPropertyAction } from "@/app/actions/properties";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "List your property — owner & builder floor listings",
  description:
    "Submit your builder floor, independent house, plot or commercial property to our Delhi NCR brokerage. Every submission is verified before publication.",
};

const STEPS = [
  {
    icon: ClipboardCheck,
    title: "You submit the details",
    copy: "Fill in the form with the configuration, size, price and location. Upload photos straight from your phone.",
  },
  {
    icon: ShieldCheck,
    title: "We verify with you",
    copy: "Our broker calls to confirm ownership, titles, dimensions and the current asking price.",
  },
  {
    icon: Home,
    title: "We publish and market it",
    copy: "Approved listings go live, are shared with matched buyers, and site visits are coordinated by us.",
  },
];

export default async function ListYourPropertyPage() {
  const [user, settings] = await Promise.all([getCurrentUser(), getSettings()]);
  return (
    <div className="section py-12">
      <header className="max-w-3xl">
        <p className="eyebrow">Exclusive owner & builder floor properties</p>
        <h1 className="heading-xl mt-3">List your property with our brokerage</h1>
        <p className="mt-4 text-muted-foreground">
          We work with independent owners, landlords and local builders across Delhi NCR. Submit your
          property once — our broker desk verifies the details, then takes over marketing, buyer
          screening and site visits. Your contact details are never published.
        </p>
      </header>

      <ol className="mt-10 grid gap-6 sm:grid-cols-3">
        {STEPS.map((step, index) => (
          <li key={step.title} className="card-surface p-6">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-navy font-display text-sm text-gold">
              {index + 1}
            </span>
            <h2 className="mt-4 font-display text-lg font-semibold text-navy">{step.title}</h2>
            <p className="mt-2 text-sm text-muted-foreground">{step.copy}</p>
          </li>
        ))}
      </ol>

      <div className="mt-12 grid gap-8 lg:grid-cols-[1fr_320px]">
        <div className="card-surface p-6 sm:p-8">
          <h2 className="font-display text-xl font-semibold text-navy">Property submission form</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Submissions are never published automatically — they appear as pending until our team
            approves them.
          </p>
          <div className="mt-6">
            {user ? (
              <PropertyForm action={submitOwnerPropertyAction} mode="owner" builders={[]} />
            ) : (
              <div className="rounded-xl bg-cream/70 p-6 text-center">
                <p className="font-display text-lg font-semibold text-navy">Create a free account to list</p>
                <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
                  An account lets you upload photos and follow your submission from pending to published.
                </p>
                <div className="mt-4 flex flex-wrap justify-center gap-3">
                  <Link href="/signup" className="inline-flex h-11 items-center rounded-full bg-navy px-6 text-sm font-semibold text-white hover:bg-navy-soft">
                    Create account
                  </Link>
                  <Link href="/login" className="inline-flex h-11 items-center rounded-full border border-border px-6 text-sm font-semibold text-navy hover:border-navy/40">
                    Sign in
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>

        <aside className="space-y-4">
          <div className="card-surface p-6">
            <h2 className="font-display text-lg font-semibold text-navy">Prefer to talk?</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Send your details on WhatsApp and a broker will call you back the same day.
            </p>
            <a
              href={`https://wa.me/${settings.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent("Hi, I would like to list my property with you.")}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex h-11 w-full items-center justify-center gap-2 rounded-full border border-[#25D366]/50 text-sm font-semibold text-[#128C4B] hover:bg-[#25D366]/10"
            >
              <PhoneCall className="h-4 w-4" aria-hidden />
              WhatsApp us
            </a>
          </div>
          <div className="card-surface p-6">
            <h2 className="font-display text-lg font-semibold text-navy">What we need</h2>
            <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
              <li>• Owner or builder name and phone number</li>
              <li>• Exact location: city, sector, locality</li>
              <li>• Configuration and carpet / built-up area</li>
              <li>• Plot size for floors, houses and land</li>
              <li>• Asking price and furnishing status</li>
              <li>• Photos and ownership details</li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
