import Link from "next/link";
import { Heart, ShieldCheck, MessageSquare } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { listFavourites } from "@/lib/repo";
import { getDb } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AccountOverviewPage() {
  const user = await getCurrentUser();
  const favourites = user ? await listFavourites(user.id) : [];
  const db = await getDb();
  const submissions = user ? await db.properties.count({ submittedByUserId: user.id }) : 0;

  return (
    <div className="grid gap-4 sm:grid-cols-3">
      <Link href="/account/favourites" className="card-surface group p-6 transition-colors hover:border-gold">
        <Heart className="h-5 w-5 text-gold" aria-hidden />
        <p className="mt-3 font-display text-2xl font-semibold text-navy">{favourites.length}</p>
        <p className="mt-1 text-sm text-muted-foreground">Saved properties</p>
      </Link>
      <Link href="/account/submissions" className="card-surface group p-6 transition-colors hover:border-gold">
        <ShieldCheck className="h-5 w-5 text-gold" aria-hidden />
        <p className="mt-3 font-display text-2xl font-semibold text-navy">{submissions}</p>
        <p className="mt-1 text-sm text-muted-foreground">My property submissions</p>
      </Link>
      <Link href="/contact" className="card-surface group p-6 transition-colors hover:border-gold">
        <MessageSquare className="h-5 w-5 text-gold" aria-hidden />
        <p className="mt-3 font-display text-2xl font-semibold text-navy">1:1</p>
        <p className="mt-1 text-sm text-muted-foreground">Talk to a broker</p>
      </Link>
    </div>
  );
}
