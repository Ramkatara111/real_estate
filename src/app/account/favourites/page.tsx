import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { listFavourites } from "@/lib/repo";
import { PropertyCard } from "@/components/property/property-card";

export const dynamic = "force-dynamic";

export default async function FavouritesPage() {
  const user = await getCurrentUser();
  const favourites = user ? await listFavourites(user.id) : [];

  if (!favourites.length) {
    return (
      <div className="card-surface p-12 text-center">
        <h2 className="font-display text-xl font-semibold text-navy">No saved properties yet</h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
          Save a property while browsing and it will appear here for quick comparison.
        </p>
        <Link
          href="/properties"
          className="mt-5 inline-flex h-11 items-center justify-center rounded-full bg-navy px-6 text-sm font-semibold text-white hover:bg-navy-soft"
        >
          Browse properties
        </Link>
      </div>
    );
  }

  return (
    <div>
      <h2 className="font-display text-xl font-semibold text-navy">Saved properties</h2>
      <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {favourites.map((property) => (
          <PropertyCard key={property.id} property={property} />
        ))}
      </div>
    </div>
  );
}
