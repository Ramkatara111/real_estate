import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { formatPrice } from "@/lib/types";

export const dynamic = "force-dynamic";

const STATUS_COPY: Record<string, string> = {
  pending: "Submitted — our broker desk is verifying the details.",
  published: "Live on the site.",
  rejected: "Not approved. A broker will call you with an explanation.",
  draft: "Saved as a draft.",
};

export default async function SubmissionsPage() {
  const user = await getCurrentUser();
  const db = await getDb();
  const submissions = user
    ? await db.properties.list({ submittedByUserId: user.id }, { sort: [{ field: "createdAt", direction: "desc" }] })
    : [];

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-xl font-semibold text-navy">My property submissions</h2>
        <Link
          href="/list-your-property"
          className="inline-flex h-10 items-center justify-center rounded-full bg-navy px-5 text-sm font-semibold text-white hover:bg-navy-soft"
        >
          Submit another property
        </Link>
      </div>

      {submissions.length ? (
        <ul className="mt-6 space-y-4">
          {submissions.map((property) => (
            <li key={property.id} className="card-surface p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h3 className="font-display text-lg font-semibold text-navy">{property.title}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {property.configuration || property.category} · {property.locality}, {property.city} ·{" "}
                    {formatPrice(property.price, property.priceUnit)}
                  </p>
                  <p className="mt-2 text-sm text-navy">{STATUS_COPY[property.status]}</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Submitted on {property.createdAt.slice(0, 10)}
                  </p>
                </div>
                <span className="rounded-full bg-cream px-3 py-1 text-xs font-medium capitalize text-navy">
                  {property.status}
                </span>
              </div>
              {property.status === "published" ? (
                <Link
                  href={`/properties/${property.slug}`}
                  className="mt-3 inline-flex text-sm font-medium text-navy hover:text-gold"
                >
                  View live listing →
                </Link>
              ) : null}
            </li>
          ))}
        </ul>
      ) : (
        <div className="card-surface mt-6 p-12 text-center">
          <h3 className="font-display text-lg font-semibold text-navy">No submissions yet</h3>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
            List your builder floor, house, plot or commercial space. Every submission is verified
            before it is published.
          </p>
          <Link
            href="/list-your-property"
            className="mt-5 inline-flex h-11 items-center justify-center rounded-full bg-navy px-6 text-sm font-semibold text-white hover:bg-navy-soft"
          >
            List your property
          </Link>
        </div>
      )}
    </div>
  );
}
