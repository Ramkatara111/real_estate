import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  BadgeCheck,
  Bath,
  BedDouble,
  Building2,
  CalendarClock,
  Compass,
  MapPin,
  Maximize2,
  ShieldCheck,
  Store,
  Train,
  Hospital,
  GraduationCap,
  ShoppingBasket,
} from "lucide-react";
import { PropertyGallery } from "@/components/property/gallery";
import { EnquiryForm } from "@/components/property/enquiry-form";
import { FavouriteButton } from "@/components/property/favourite-button";
import { PropertyCard } from "@/components/property/property-card";
import { getPropertyBySlug, listProperties, listFavourites, relatedProperties } from "@/lib/repo";
import { getCurrentUser, getSettings } from "@/lib/auth";
import { formatArea, formatPrice } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const property = await getPropertyBySlug(slug);
  if (!property) return { title: "Property not found" };
  return {
    title: `${property.title} — ${formatPrice(property.price, property.priceUnit)}`,
    description: `${property.configuration} ${property.category.replace(/-/g, " ")} in ${property.locality}, ${property.city}. ${property.description.slice(0, 140)}`,
    openGraph: {
      title: property.title,
      description: property.description.slice(0, 200),
      images: property.images[0] ? [property.images[0]] : undefined,
      type: "website",
    },
  };
}

export default async function PropertyDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const property = await getPropertyBySlug(slug);
  if (!property || property.status !== "published") notFound();

  const [settings, related, all, user] = await Promise.all([
    getSettings(),
    relatedProperties(property),
    listProperties({ pageSize: 1 }),
    getCurrentUser(),
  ]);
  const favourites = user ? await listFavourites(user.id) : [];
  const saved = favourites.some((item) => item.id === property.id);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SingleFamilyResidence",
    name: property.title,
    description: property.description,
    image: property.images,
    url: `${process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:4000"}/properties/${property.slug}`,
    address: {
      "@type": "PostalAddress",
      addressLocality: property.locality,
      addressRegion: property.city,
      addressCountry: "IN",
    },
    floorSize: {
      "@type": "QuantitativeValue",
      value: property.carpetArea || property.plotArea,
      unitCode: "FTK",
    },
    numberOfRooms: property.bhk || undefined,
    offers: {
      "@type": "Offer",
      price: property.price,
      priceCurrency: "INR",
      availability: "https://schema.org/InStock",
    },
  };

  const keyFacts = [
    { icon: Building2, label: "Property type", value: property.category.replace(/-/g, " ") },
    { icon: BedDouble, label: "Configuration", value: property.configuration },
    { icon: Maximize2, label: "Carpet area", value: property.carpetArea ? formatArea(property.carpetArea) : "—" },
    { icon: Store, label: "Built-up area", value: property.superBuiltUpArea ? formatArea(property.superBuiltUpArea) : "—" },
    { icon: Compass, label: "Facing", value: property.facing },
    { icon: CalendarClock, label: "Possession", value: property.possessionStatus.replace(/-/g, " ") },
    { icon: Bath, label: "Furnishing", value: property.furnishing.replace(/-/g, " ") },
    { icon: MapPin, label: "Floor", value: property.floorInfo },
  ];

  const nearby = [
    { icon: GraduationCap, label: "Schools", items: property.nearby.schools },
    { icon: Hospital, label: "Hospitals", items: property.nearby.hospitals },
    { icon: Train, label: "Metro & transport", items: property.nearby.metro },
    { icon: ShoppingBasket, label: "Markets", items: property.nearby.markets },
  ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="section py-8">
        <nav className="text-xs text-muted-foreground" aria-label="Breadcrumb">
          <Link href="/" className="hover:text-navy">
            Home
          </Link>
          <span className="mx-2">/</span>
          <Link href="/properties" className="hover:text-navy">
            Properties
          </Link>
          <span className="mx-2">/</span>
          <Link href={`/locations/${property.city.toLowerCase().replace(/\s+/g, "-")}`} className="hover:text-navy">
            {property.city}
          </Link>
          <span className="mx-2">/</span>
          <span className="text-navy">{property.configuration}</span>
        </nav>

        <div className="mt-5 grid gap-8 lg:grid-cols-[1fr_380px]">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              {property.verified ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-navy px-3 py-1 text-xs font-medium text-white">
                  <BadgeCheck className="h-3.5 w-3.5 text-gold" aria-hidden /> Verified listing
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-full border border-border bg-white px-3 py-1 text-xs font-medium text-navy">
                  <ShieldCheck className="h-3.5 w-3.5 text-gold" aria-hidden /> Pending verification
                </span>
              )}
              <span className="rounded-full border border-border bg-white px-3 py-1 text-xs font-medium capitalize text-navy">
                {property.transaction === "buy" ? "For sale" : property.transaction === "rent" ? "For rent" : "For lease"}
              </span>
              {property.featured ? (
                <span className="rounded-full bg-gold px-3 py-1 text-xs font-medium text-navy">Featured</span>
              ) : null}
            </div>

            <h1 className="mt-4 font-display text-3xl leading-tight font-semibold text-navy sm:text-4xl">
              {property.title}
            </h1>
            <p className="mt-2 flex items-center gap-1.5 text-muted-foreground">
              <MapPin className="h-4 w-4 text-gold" aria-hidden />
              {property.address}
              {property.builderName ? ` · ${property.builderName}` : ""}
            </p>

            <p className="mt-5 font-display text-3xl font-semibold text-navy">
              {formatPrice(property.price, property.priceUnit)}
              {property.priceUnit === "total" ? (
                <span className="ml-2 text-sm font-normal text-muted-foreground">
                  {property.carpetArea ? `· ${formatArea(property.carpetArea)}` : ""}
                </span>
              ) : null}
            </p>

            <div className="mt-6">
              <PropertyGallery images={property.images} title={property.title} videoUrl={property.videoUrl} />
            </div>

            <section className="mt-8">
              <h2 className="font-display text-xl font-semibold text-navy">Key facts</h2>
              <dl className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {keyFacts.map((fact) => (
                  <div key={fact.label} className="card-surface p-4">
                    <dt className="flex items-center gap-2 text-xs uppercase tracking-wider text-muted-foreground">
                      <fact.icon className="h-4 w-4 text-gold" aria-hidden />
                      {fact.label}
                    </dt>
                    <dd className="mt-1.5 text-sm font-medium capitalize text-navy">{fact.value}</dd>
                  </div>
                ))}
              </dl>
            </section>

            <section className="mt-8">
              <h2 className="font-display text-xl font-semibold text-navy">About this property</h2>
              <p className="mt-3 leading-relaxed text-muted-foreground">{property.description}</p>
              <p className="mt-3 rounded-lg border border-gold/40 bg-cream/70 p-4 text-sm text-navy">
                Availability, price and possession are confirmed by our broker desk before a viewing
                or transaction. Listing content is sample data until replaced with live inventory.
              </p>
            </section>

            {property.amenities.length ? (
              <section className="mt-8">
                <h2 className="font-display text-xl font-semibold text-navy">Amenities</h2>
                <ul className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {property.amenities.map((amenity) => (
                    <li key={amenity} className="flex items-center gap-2 text-sm text-navy">
                      <span className="h-1.5 w-1.5 rounded-full bg-gold" aria-hidden />
                      {amenity}
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            <section className="mt-8">
              <h2 className="font-display text-xl font-semibold text-navy">Location & nearby</h2>
              <div className="mt-4 overflow-hidden rounded-2xl border border-border">
                <iframe
                  title={`Map showing ${property.title}`}
                  src={`https://www.google.com/maps?q=${property.mapLat},${property.mapLng}&z=15&output=embed`}
                  width="100%"
                  height="320"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="block"
                />
              </div>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {nearby.map((group) => (
                  <div key={group.label} className="card-surface p-4">
                    <h3 className="flex items-center gap-2 text-sm font-semibold text-navy">
                      <group.icon className="h-4 w-4 text-gold" aria-hidden />
                      {group.label}
                    </h3>
                    <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
                      {group.items.length ? (
                        group.items.map((item) => <li key={item}>{item}</li>)
                      ) : (
                        <li>Details shared on request.</li>
                      )}
                    </ul>
                  </div>
                ))}
              </div>
            </section>

            {property.reraId ? (
              <section className="mt-8">
                <h2 className="font-display text-xl font-semibold text-navy">RERA details</h2>
                <dl className="mt-3 card-surface p-4 text-sm">
                  <dt className="text-muted-foreground">RERA registration number</dt>
                  <dd className="mt-1 font-medium text-navy">{property.reraId}</dd>
                </dl>
              </section>
            ) : null}
          </div>

          <aside id="enquiry" className="lg:sticky lg:top-28 lg:self-start">
            <div className="card-surface p-6">
              <h2 className="font-display text-xl font-semibold text-navy">Interested in This Property?</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Share your details — a broker will call you back with verified pricing and a site
                visit slot.
              </p>
              <div className="mt-5">
                <EnquiryForm
                  propertyId={property.id}
                  propertyTitle={property.title}
                  whatsapp={settings.whatsapp}
                />
              </div>
              <div className="mt-4">
                <FavouriteButton
                  propertyId={property.id}
                  saved={saved}
                  signedIn={Boolean(user)}
                />
              </div>
            </div>

            <div className="mt-4 rounded-2xl border border-border bg-cream/70 p-5">
              <p className="text-sm font-semibold text-navy">Talk to a broker</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Call {settings.phone} · {settings.officeHours}
              </p>
              <a
                href={`https://wa.me/${settings.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(
                  `Hello, I am interested in ${property.title} (${property.locality}, ${property.city}).`,
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex h-11 w-full items-center justify-center rounded-full border border-[#25D366]/50 bg-white text-sm font-semibold text-[#128C4B] transition-colors hover:bg-[#25D366]/10"
              >
                WhatsApp about this property
              </a>
            </div>
          </aside>
        </div>

        {related.length ? (
          <section className="mt-14">
            <h2 className="heading-lg">Similar properties in {property.city}</h2>
            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((item) => (
                <PropertyCard key={item.id} property={item} />
              ))}
            </div>
          </section>
        ) : null}

        <p className="mt-10 text-xs text-muted-foreground">
          Reference {property.id} · {all.total} published listings in the network
        </p>
      </div>
    </>
  );
}
