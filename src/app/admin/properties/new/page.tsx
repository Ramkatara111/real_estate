import { listBuilders } from "@/lib/repo";
import { PropertyForm } from "@/components/property/property-form";
import { createPropertyAction } from "@/app/actions/properties";

export const dynamic = "force-dynamic";

export default async function NewPropertyPage() {
  const builders = await listBuilders();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-xl font-semibold text-navy">Add a property</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Create a listing directly. Publishing here means it appears on the public site straight
          away — leave the status as pending if the details still need checking.
        </p>
      </div>
      <div className="card-surface p-6 sm:p-8">
        <PropertyForm
          action={createPropertyAction}
          mode="admin"
          builders={builders.map((builder) => ({ id: builder.id, name: builder.name }))}
        />
      </div>
    </div>
  );
}
