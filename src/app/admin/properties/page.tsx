import type { Metadata } from "next";
import Link from "next/link";
import { Plus, Pencil, CheckCircle2, XCircle, Star, BadgeCheck, Trash2 } from "lucide-react";
import { listBuilders, listProperties } from "@/lib/repo";
import { formatPrice } from "@/lib/types";
import { SubmitButton } from "@/components/admin/actions";
import {
  deletePropertyAction,
  setPropertyStatusAction,
  togglePropertyFlagAction,
} from "@/app/actions/properties";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Properties — broker dashboard",
  robots: { index: false, follow: false },
};

const STATUS_TABS = [
  { value: "", label: "All" },
  { value: "published", label: "Published" },
  { value: "pending", label: "Pending" },
  { value: "rejected", label: "Rejected" },
  { value: "draft", label: "Draft" },
];

export default async function AdminPropertiesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const status = typeof params.status === "string" ? params.status : "";

  const [result, builderList] = await Promise.all([
    listProperties({
      includeAllStatuses: true,
      status: status || undefined,
      pageSize: 100,
      sort: "newest",
    }),
    listBuilders(),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-semibold text-navy">Property management</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {result.total} listings · publish, verify, feature or remove any listing.
          </p>
        </div>
        <Link
          href="/admin/properties/new"
          className="inline-flex h-11 items-center gap-2 rounded-full bg-navy px-5 text-sm font-semibold text-white hover:bg-navy-soft"
        >
          <Plus className="h-4 w-4" aria-hidden />
          Add property
        </Link>
      </div>

      <nav className="flex flex-wrap gap-2" aria-label="Property status filter">
        {STATUS_TABS.map((tab) => (
          <Link
            key={tab.label}
            href={tab.value ? `/admin/properties?status=${tab.value}` : "/admin/properties"}
            className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
              status === tab.value
                ? "bg-navy text-white"
                : "border border-border bg-white text-navy hover:border-navy/30"
            }`}
          >
            {tab.label}
          </Link>
        ))}
      </nav>

      {result.items.length ? (
        <div className="card-surface overflow-x-auto">
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead className="border-b border-border text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="px-4 py-3 font-medium">Property</th>
                <th className="px-4 py-3 font-medium">Price</th>
                <th className="px-4 py-3 font-medium">Builder</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Flags</th>
                <th className="px-4 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {result.items.map((property) => (
                <tr key={property.id} className="align-middle">
                  <td className="px-4 py-3">
                    <p className="font-medium text-navy">{property.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {property.locality}, {property.city} · {property.configuration} ·{" "}
                      {property.source}
                    </p>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-navy">
                    {formatPrice(property.price, property.priceUnit)}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {property.builderName || "—"}
                  </td>
                  <td className="px-4 py-3">
                    <span className="rounded-full bg-cream px-2.5 py-1 text-[11px] font-medium capitalize text-navy">
                      {property.status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <SubmitButton
                        action={togglePropertyFlagAction}
                        name="flag"
                        value="verified"
                        confirm={undefined}
                        className="px-2"
                      >
                        <input type="hidden" name="id" value={property.id} />
                        <BadgeCheck
                          className={`h-4 w-4 ${property.verified ? "text-gold" : "text-muted-foreground/40"}`}
                          aria-hidden
                        />
                        <span className="sr-only">Toggle verified for {property.title}</span>
                      </SubmitButton>
                      <SubmitButton action={togglePropertyFlagAction} name="flag" value="featured" className="px-2">
                        <input type="hidden" name="id" value={property.id} />
                        <Star
                          className={`h-4 w-4 ${property.featured ? "text-gold" : "text-muted-foreground/40"}`}
                          aria-hidden
                        />
                        <span className="sr-only">Toggle featured for {property.title}</span>
                      </SubmitButton>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        href={`/admin/properties/${property.id}/edit`}
                        className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border px-3 text-xs font-medium text-navy hover:border-navy/40"
                      >
                        <Pencil className="h-3.5 w-3.5" aria-hidden /> Edit
                      </Link>
                      {property.status !== "published" ? (
                        <SubmitButton
                          action={setPropertyStatusAction}
                          name="status"
                          value="published"
                          variant="primary"
                        >
                          <input type="hidden" name="id" value={property.id} />
                          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden /> Publish
                        </SubmitButton>
                      ) : (
                        <SubmitButton action={setPropertyStatusAction} name="status" value="pending">
                          <input type="hidden" name="id" value={property.id} />
                          <XCircle className="h-3.5 w-3.5" aria-hidden /> Unpublish
                        </SubmitButton>
                      )}
                      <SubmitButton
                        action={deletePropertyAction}
                        name="id"
                        value={property.id}
                        variant="danger"
                        confirm={`Delete “${property.title}” permanently?`}
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden /> Delete
                      </SubmitButton>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="card-surface p-12 text-center">
          <p className="font-display text-lg font-semibold text-navy">No listings in this view</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Add a property manually or approve an owner submission.
          </p>
        </div>
      )}

      <p className="text-xs text-muted-foreground">
        Showing {result.total} listings · {builderList.length} builder profiles in the directory.
      </p>
    </div>
  );
}
