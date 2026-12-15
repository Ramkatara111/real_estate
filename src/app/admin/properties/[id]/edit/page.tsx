import Link from "next/link";
import { notFound } from "next/navigation";
import { getDb } from "@/lib/db";
import { listBuilders } from "@/lib/repo";
import { PropertyForm } from "@/components/property/property-form";
import { updatePropertyAction } from "@/app/actions/properties";

export const dynamic = "force-dynamic";

export default async function EditPropertyPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const db = await getDb();
  const [property, builders] = await Promise.all([db.properties.get(id), listBuilders()]);
  if (!property) notFound();

  return (
    <div className="space-y-6">
      <div>
        <Link href="/admin/properties" className="text-xs text-muted-foreground hover:text-navy">
          ← Back to properties
        </Link>
        <h2 className="mt-2 font-display text-xl font-semibold text-navy">Edit listing</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          {property.title} · submitted by {property.submittedByName || "broker"}
          {property.submittedByPhone ? ` (${property.submittedByPhone})` : ""}
        </p>
      </div>
      <div className="card-surface p-6 sm:p-8">
        <PropertyForm
          action={updatePropertyAction}
          mode="admin"
          id={property.id}
          initial={property}
          builders={builders.map((builder) => ({ id: builder.id, name: builder.name }))}
        />
      </div>
    </div>
  );
}
