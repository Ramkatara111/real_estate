import Image from "next/image";
import Link from "next/link";
import { BadgeCheck, MapPin, Maximize2, BedDouble, ArrowUpRight } from "lucide-react";
import type { Property } from "@/lib/types";
import { formatArea, formatPrice } from "@/lib/types";

export function PropertyCard({ property }: { property: Property }) {
  return (
    <article className="card-surface group flex flex-col overflow-hidden transition-shadow hover:shadow-[0_18px_44px_-18px_rgba(16,28,44,0.35)]">
      <div className="relative aspect-[4/3] overflow-hidden bg-navy/10">
        <Image
          src={property.images[0]}
          alt={property.title}
          fill
          sizes="(max-width: 768px) 100vw, 33vw"
          className="object-cover transition-transform duration-700 group-hover:scale-105"
        />
        <div className="absolute top-3 left-3 flex flex-wrap gap-2">
          {property.verified ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-navy/90 px-2.5 py-1 text-[11px] font-medium text-white">
              <BadgeCheck className="h-3.5 w-3.5 text-gold" aria-hidden /> Verified listing
            </span>
          ) : null}
          {property.featured ? (
            <span className="rounded-full bg-gold px-2.5 py-1 text-[11px] font-medium text-navy">
              Featured
            </span>
          ) : null}
          {property.source === "owner" ? (
            <span className="rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-medium text-navy">
              Owner listed
            </span>
          ) : null}
        </div>
        <div className="absolute right-3 bottom-3 rounded-full bg-white/95 px-3 py-1 text-sm font-semibold text-navy">
          {formatPrice(property.price, property.priceUnit)}
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-5">
        <div>
          <h3 className="font-display text-lg leading-snug font-semibold text-navy">
            <Link href={`/properties/${property.slug}`} className="hover:text-gold">
              {property.title}
            </Link>
          </h3>
          <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
            <MapPin className="h-4 w-4 text-gold" aria-hidden />
            {property.locality}, {property.city}
            {property.builderName ? ` · ${property.builderName}` : ""}
          </p>
        </div>

        <dl className="flex flex-wrap gap-x-5 gap-y-2 border-t border-border pt-3 text-sm text-navy">
          {property.configuration ? (
            <div className="flex items-center gap-1.5">
              <BedDouble className="h-4 w-4 text-gold" aria-hidden />
              <dd>{property.configuration}</dd>
            </div>
          ) : null}
          {property.carpetArea ? (
            <div className="flex items-center gap-1.5">
              <Maximize2 className="h-4 w-4 text-gold" aria-hidden />
              <dd>{formatArea(property.carpetArea)}</dd>
            </div>
          ) : null}
          {property.plotArea && !property.carpetArea ? (
            <div className="flex items-center gap-1.5">
              <Maximize2 className="h-4 w-4 text-gold" aria-hidden />
              <dd>Plot {formatArea(property.plotArea)}</dd>
            </div>
          ) : null}
          <div className="text-muted-foreground">
            <dd className="capitalize">{property.possessionStatus.replace(/-/g, " ")}</dd>
          </div>
        </dl>

        <div className="mt-auto flex items-center gap-2 pt-1">
          <ButtonLink href={`/properties/${property.slug}`} className="flex-1">
            View details
          </ButtonLink>
          <ButtonLink href={`/properties/${property.slug}#enquiry`} variant="outline" className="flex-1">
            Contact broker
            <ArrowUpRight className="ml-1 h-4 w-4" aria-hidden />
          </ButtonLink>
        </div>
      </div>
    </article>
  );
}

function ButtonLink({
  href,
  children,
  variant = "default",
  className = "",
}: {
  href: string;
  children: React.ReactNode;
  variant?: "default" | "outline";
  className?: string;
}) {
  const base =
    "inline-flex h-10 items-center justify-center rounded-full px-4 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";
  const styles =
    variant === "default"
      ? "bg-navy text-white hover:bg-navy-soft"
      : "border border-navy/20 text-navy hover:border-navy hover:bg-navy/5";
  return (
    <Link href={href} className={`${base} ${styles} ${className}`}>
      {children}
    </Link>
  );
}
