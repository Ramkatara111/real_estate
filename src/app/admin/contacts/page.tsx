import { Trash2 } from "lucide-react";
import { listOwnerContacts } from "@/lib/repo";
import { SubmitButton } from "@/components/admin/actions";
import { OwnerContactForm } from "@/components/admin/forms";
import { deleteOwnerContactAction } from "@/app/actions/properties";

export const dynamic = "force-dynamic";

export default async function AdminContactsPage() {
  const owners = await listOwnerContacts();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-xl font-semibold text-navy">Builder & owner contacts</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Owner, landlord, independent developer and builder sales contacts with their inventory and
          internal notes. These details are internal — they are never shown on the public site.
        </p>
      </div>

      <div className="card-surface p-6">
        <h3 className="font-display text-lg font-semibold text-navy">Add a contact</h3>
        <div className="mt-4">
          <OwnerContactForm />
        </div>
      </div>

      {owners.length ? (
        <div className="card-surface overflow-x-auto">
          <table className="w-full min-w-[820px] text-left text-sm">
            <thead className="border-b border-border text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="px-4 py-3 font-medium">Name</th>
                <th className="px-4 py-3 font-medium">Type</th>
                <th className="px-4 py-3 font-medium">Contact</th>
                <th className="px-4 py-3 font-medium">Locality</th>
                <th className="px-4 py-3 font-medium">Inventory</th>
                <th className="px-4 py-3 font-medium">Notes</th>
                <th className="px-4 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {owners.map((owner) => (
                <tr key={owner.id}>
                  <td className="px-4 py-3">
                    <p className="font-medium text-navy">{owner.name}</p>
                    <p className="text-xs text-muted-foreground">{owner.organization}</p>
                  </td>
                  <td className="px-4 py-3 capitalize text-muted-foreground">
                    {owner.type.replace(/-/g, " ")}
                  </td>
                  <td className="px-4 py-3">
                    <p className="text-navy">{owner.phone}</p>
                    <p className="text-xs text-muted-foreground">{owner.email}</p>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{owner.locality || "—"}</td>
                  <td className="px-4 py-3 text-navy">{owner.inventoryCount}</td>
                  <td className="max-w-xs px-4 py-3 text-muted-foreground">{owner.notes}</td>
                  <td className="px-4 py-3">
                    <SubmitButton
                      action={deleteOwnerContactAction}
                      name="id"
                      value={owner.id}
                      variant="danger"
                      confirm={`Remove ${owner.name} from the contact list?`}
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden />
                      <span className="sr-only">Delete contact</span>
                    </SubmitButton>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="card-surface p-12 text-center">
          <p className="font-display text-lg font-semibold text-navy">No contacts yet</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Add builders, owners and landlords you work with.
          </p>
        </div>
      )}
    </div>
  );
}
