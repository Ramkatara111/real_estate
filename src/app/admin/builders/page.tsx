import { Trash2 } from "lucide-react";
import { getDb } from "@/lib/db";
import { listBuilders, listProjects } from "@/lib/repo";
import { SubmitButton } from "@/components/admin/actions";
import { BuilderForm } from "@/components/admin/forms";
import { deleteBuilderAction, reviewProjectAction } from "@/app/actions/builders";

export const dynamic = "force-dynamic";

export default async function AdminBuildersPage() {
  const [builders, projects] = await Promise.all([listBuilders(), listProjects()]);
  await getDb();
  const pending = projects.filter((project) => project.approval === "pending");

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-display text-xl font-semibold text-navy">Builders & developers</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Public developer profiles and the project submissions sent in by builders. Nothing a
          builder submits goes live until you approve it.
        </p>
      </div>

      <section className="card-surface p-6">
        <h3 className="font-display text-lg font-semibold text-navy">
          Project submissions awaiting review ({pending.length})
        </h3>
        {pending.length ? (
          <ul className="mt-4 divide-y divide-border">
            {pending.map((project) => (
              <li key={project.id} className="py-4">
                <p className="font-medium text-navy">
                  {project.name} <span className="text-muted-foreground">· {project.city}</span>
                </p>
                <p className="mt-0.5 text-sm text-muted-foreground">
                  {project.companyName} — {project.submittedByName} {project.submittedByPhone}
                </p>
                <p className="mt-1 text-sm text-navy">
                  {project.configuration} · {project.status.replace(/-/g, " ")}
                  {project.possession ? ` · possession ${project.possession}` : ""}
                </p>
                <p className="mt-1 text-sm text-muted-foreground">{project.description}</p>
                {project.inventoryNotes ? (
                  <p className="mt-1 text-xs text-muted-foreground">Inventory: {project.inventoryNotes}</p>
                ) : null}
                <form action={reviewProjectAction} className="mt-3 flex flex-wrap items-center gap-2">
                  <input type="hidden" name="id" value={project.id} />
                  <label htmlFor={`link-${project.id}`} className="text-xs text-muted-foreground">
                    Attach to developer profile
                  </label>
                  <select
                    id={`link-${project.id}`}
                    name="builderId"
                    className="h-9 rounded-lg border border-border bg-white px-2 text-sm text-navy"
                  >
                    <option value="">No profile (keep internal)</option>
                    {builders.map((builder) => (
                      <option key={builder.id} value={builder.id}>
                        {builder.name}
                      </option>
                    ))}
                  </select>
                  <button
                    name="decision"
                    value="approve"
                    className="h-9 rounded-lg bg-navy px-4 text-sm font-medium text-white hover:bg-navy-soft"
                  >
                    Approve
                  </button>
                  <button
                    name="decision"
                    value="reject"
                    className="h-9 rounded-lg border border-destructive/30 px-4 text-sm font-medium text-destructive hover:bg-destructive/10"
                  >
                    Reject
                  </button>
                </form>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-sm text-muted-foreground">No project submissions are waiting.</p>
        )}
      </section>

      <section className="card-surface p-6">
        <h3 className="font-display text-lg font-semibold text-navy">Add a developer</h3>
        <div className="mt-4">
          <BuilderForm />
        </div>
      </section>

      <section className="space-y-3">
        <h3 className="font-display text-lg font-semibold text-navy">All developers ({builders.length})</h3>
        {builders.map((builder) => (
          <details key={builder.id} className="card-surface p-5">
            <summary className="flex cursor-pointer flex-wrap items-center justify-between gap-3">
              <span>
                <span className="font-display text-base font-semibold text-navy">{builder.name}</span>
                <span className="ml-2 text-sm text-muted-foreground">
                  {builder.locations.join(", ")} · {builder.projects.length} projects
                </span>
              </span>
              <span className="text-xs font-medium text-gold">Edit</span>
            </summary>
            <div className="mt-4 space-y-4">
              <BuilderForm builder={builder} />
              <SubmitButton
                action={deleteBuilderAction}
                name="id"
                value={builder.id}
                variant="danger"
                confirm={`Delete ${builder.name}? Listings linked to it will keep their text but lose the profile link.`}
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden />
                Delete developer
              </SubmitButton>
            </div>
          </details>
        ))}
      </section>
    </div>
  );
}
