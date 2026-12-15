import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { ProjectForm } from "@/components/property/project-form";

export const dynamic = "force-dynamic";

const COPY: Record<string, string> = {
  pending: "Submitted — under review by our broker desk.",
  approved: "Approved and added to the developer directory.",
  rejected: "Not approved. A broker will call you with an explanation.",
};

export default async function ProjectsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "builder" && user.role !== "admin") redirect("/account");

  const db = await getDb();
  const mine = await db.projects.list(
    { submittedByUserId: user.id },
    { sort: [{ field: "createdAt", direction: "desc" }] },
  );

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_1.1fr]">
      <div>
        <h2 className="font-display text-xl font-semibold text-navy">Your project submissions</h2>
        {mine.length ? (
          <ul className="mt-4 space-y-3">
            {mine.map((project) => (
              <li key={project.id} className="card-surface p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-display text-base font-semibold text-navy">{project.name}</h3>
                    <p className="text-sm text-muted-foreground">
                      {project.city} · {project.configuration}
                    </p>
                  </div>
                  <span className="rounded-full bg-cream px-3 py-1 text-xs font-medium capitalize text-navy">
                    {project.approval ?? "approved"}
                  </span>
                </div>
                <p className="mt-2 text-sm text-navy">{COPY[project.approval ?? "approved"]}</p>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-sm text-muted-foreground">
            You have not submitted a project yet. Use the form to share a project and its inventory.
          </p>
        )}
      </div>
      <div className="card-surface p-6">
        <h2 className="font-display text-lg font-semibold text-navy">Submit a project</h2>
        <p className="mb-5 mt-1 text-sm text-muted-foreground">
          Projects are reviewed by the admin before anything is published.
        </p>
        <ProjectForm />
      </div>
    </div>
  );
}
