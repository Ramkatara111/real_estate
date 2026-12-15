import { Trash2 } from "lucide-react";
import { listLeads } from "@/lib/repo";
import { LEAD_STATUSES } from "@/lib/types";
import { SubmitSelect, SubmitButton } from "@/components/admin/actions";
import { LeadNoteForm } from "@/components/admin/forms";
import {
  removeLeadAction,
  updateLeadStatusAction,
} from "@/app/actions/leads-admin";

export const dynamic = "force-dynamic";

const STATUS_OPTIONS = LEAD_STATUSES.map((status) => ({
  value: status,
  label: status.replace(/-/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase()),
}));

export default async function AdminLeadsPage() {
  const leads = await listLeads();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-xl font-semibold text-navy">Lead management</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          {leads.length} enquiries from the website, WhatsApp and the contact form. Update status,
          add internal notes and set follow-up dates.
        </p>
      </div>

      {leads.length ? (
        <div className="space-y-4">
          {leads.map((lead) => (
            <article key={lead.id} className="card-surface p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0">
                  <h3 className="font-display text-lg font-semibold text-navy">{lead.name}</h3>
                  <p className="mt-0.5 text-sm text-muted-foreground">
                    <a href={`tel:${lead.phone}`} className="hover:text-navy">
                      {lead.phone}
                    </a>
                    {lead.email ? ` · ${lead.email}` : ""}
                  </p>
                  <p className="mt-1 text-sm text-navy">{lead.propertyTitle}</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {lead.intent} · budget {lead.budget || "not specified"} ·{" "}
                    {lead.preferredLocation || "location open"} · received {lead.createdAt.slice(0, 10)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <SubmitSelect
                    action={updateLeadStatusAction}
                    name="status"
                    value={lead.status}
                    options={STATUS_OPTIONS}
                    label="Lead status"
                    hidden={{ id: lead.id }}
                  />
                  <SubmitButton
                    action={removeLeadAction}
                    name="id"
                    value={lead.id}
                    variant="danger"
                    confirm={`Delete the enquiry from ${lead.name}?`}
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden />
                    <span className="sr-only">Delete lead</span>
                  </SubmitButton>
                </div>
              </div>

              {lead.message ? (
                <p className="mt-3 rounded-lg bg-cream/70 p-3 text-sm text-navy">{lead.message}</p>
              ) : null}

              {lead.notes.length ? (
                <ul className="mt-3 space-y-1.5">
                  {lead.notes.map((note) => (
                    <li key={note.id} className="text-xs text-muted-foreground">
                      <span className="font-medium text-navy">Note:</span> {note.text}{" "}
                      <span className="opacity-70">({note.createdAt.slice(0, 10)})</span>
                    </li>
                  ))}
                </ul>
              ) : null}

              {lead.status === "converted" && lead.commission ? (
                <p className="mt-3 text-sm font-medium text-green-700">
                  Deal closed — commission ₹{lead.commission.toLocaleString("en-IN")}
                </p>
              ) : null}
              {lead.followUpDate ? (
                <p className="mt-2 text-xs text-muted-foreground">Follow up on {lead.followUpDate}</p>
              ) : null}

              <LeadNoteForm leadId={lead.id} converted={lead.status === "converted"} commission={lead.commission} />
            </article>
          ))}
        </div>
      ) : (
        <div className="card-surface p-12 text-center">
          <p className="font-display text-lg font-semibold text-navy">No leads yet</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Enquiries from the property pages and contact form land here.
          </p>
        </div>
      )}
    </div>
  );
}
