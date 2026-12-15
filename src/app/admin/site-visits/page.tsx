import { Trash2 } from "lucide-react";
import { listSiteVisits } from "@/lib/repo";
import { SubmitButton, SubmitSelect } from "@/components/admin/actions";
import { SiteVisitForm } from "@/components/admin/forms";
import { removeSiteVisitAction, setSiteVisitStatusAction } from "@/app/actions/leads-admin";

export const dynamic = "force-dynamic";

const VISIT_STATUS_OPTIONS = [
  { value: "scheduled", label: "Scheduled" },
  { value: "completed", label: "Completed" },
  { value: "cancelled", label: "Cancelled" },
  { value: "no-show", label: "No show" },
];

export default async function AdminSiteVisitsPage() {
  const visits = await listSiteVisits();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-xl font-semibold text-navy">Site visit planner</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Schedule a visit with the customer, then update the outcome after the visit.
        </p>
      </div>

      <div className="card-surface p-6">
        <h3 className="font-display text-lg font-semibold text-navy">Schedule a visit</h3>
        <div className="mt-4">
          <SiteVisitForm />
        </div>
      </div>

      {visits.length ? (
        <div className="card-surface overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="border-b border-border text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="px-4 py-3 font-medium">Property</th>
                <th className="px-4 py-3 font-medium">Customer</th>
                <th className="px-4 py-3 font-medium">When</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {visits.map((visit) => (
                <tr key={visit.id}>
                  <td className="px-4 py-3">
                    <p className="font-medium text-navy">{visit.propertyTitle}</p>
                    {visit.notes ? (
                      <p className="text-xs text-muted-foreground">{visit.notes}</p>
                    ) : null}
                  </td>
                  <td className="px-4 py-3">
                    <p className="text-navy">{visit.customerName}</p>
                    <p className="text-xs text-muted-foreground">{visit.customerPhone}</p>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-navy">
                    {visit.date} · {visit.time}
                  </td>
                  <td className="px-4 py-3">
                    <SubmitSelect
                      action={setSiteVisitStatusAction}
                      name="status"
                      value={visit.status}
                      options={VISIT_STATUS_OPTIONS}
                      label="Visit status"
                      hidden={{ id: visit.id }}
                    />
                  </td>
                  <td className="px-4 py-3">
                    <SubmitButton
                      action={removeSiteVisitAction}
                      name="id"
                      value={visit.id}
                      variant="danger"
                      confirm="Remove this site visit?"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden />
                      <span className="sr-only">Delete site visit</span>
                    </SubmitButton>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="card-surface p-12 text-center">
          <p className="font-display text-lg font-semibold text-navy">No site visits scheduled</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Use the form above, or ask a customer to request one from a property page.
          </p>
        </div>
      )}
    </div>
  );
}
