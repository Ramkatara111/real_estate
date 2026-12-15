"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { getCurrentUser, requireRole } from "@/lib/auth";
import { sendEmail } from "@/lib/notify";
import { allowRequest } from "@/lib/rate-limit";
import type { ActionState } from "./auth";

const NO_PARTNERSHIP_NOTE =
  "Developer profile for information only. Inclusion here is not an endorsement, authorised sales mandate or partnership.";

const builderSchema = z.object({
  name: z.string().trim().min(2, "Enter the developer name"),
  description: z.string().trim().optional().default(""),
  locations: z.string().trim().optional().default(""),
  established: z.string().trim().optional().default(""),
  website: z.string().trim().optional().default(""),
  affiliationNote: z.string().trim().optional().default(""),
});

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

function errorsFrom(error: z.ZodError) {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "form";
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}

const list = (value: string) =>
  value
    .split(",")
    .map((entry) => entry.trim())
    .filter(Boolean);

export async function saveBuilderAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireRole("admin");
  const parsed = builderSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) {
    return { ok: false, message: "Check the highlighted fields.", fieldErrors: errorsFrom(parsed.error) };
  }
  const data = parsed.data;
  const id = String(formData.get("id") ?? "");
  const db = await getDb();

  if (id) {
    await db.builders.update(id, {
      name: data.name,
      description: data.description,
      locations: list(data.locations),
      established: data.established,
      website: data.website,
      affiliationNote: data.affiliationNote || NO_PARTNERSHIP_NOTE,
    });
  } else {
    let slug = slugify(data.name);
    let n = 1;
    while (await db.builders.findOne({ slug })) slug = `${slugify(data.name)}-${++n}`;
    await db.builders.insert({
      id: crypto.randomUUID(),
      name: data.name,
      slug,
      logo: data.name
        .split(/\s+/)
        .map((word) => word[0])
        .join("")
        .slice(0, 3)
        .toUpperCase(),
      description: data.description,
      locations: list(data.locations),
      established: data.established,
      website: data.website,
      affiliationNote: data.affiliationNote || NO_PARTNERSHIP_NOTE,
      projects: [],
      createdAt: new Date().toISOString(),
    });
  }
  revalidatePath("/admin/builders");
  revalidatePath("/builders");
  return { ok: true, message: id ? "Developer updated." : "Developer added." };
}

export async function deleteBuilderAction(formData: FormData) {
  await requireRole("admin");
  const db = await getDb();
  const id = String(formData.get("id"));
  await db.builders.remove(id);
  revalidatePath("/admin/builders");
  revalidatePath("/builders");
}

const projectSchema = z.object({
  companyName: z.string().trim().min(2, "Enter your company name"),
  name: z.string().trim().min(2, "Enter the project name"),
  city: z.string().trim().min(2, "Enter the city"),
  locality: z.string().trim().optional().default(""),
  configuration: z.string().trim().min(2, "Enter the configurations on offer, e.g. 2, 3 BHK"),
  possession: z.string().trim().optional().default(""),
  status: z.enum(["launched", "under-construction", "ready", "sold-out"]).default("launched"),
  description: z.string().trim().min(10, "Describe the project in a sentence or two"),
  inventoryNotes: z.string().trim().optional().default(""),
});

/** Builder / developer submits a project and inventory summary — held as pending until the admin approves it. */
export async function submitProjectAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await getCurrentUser();
  if (!user || (user.role !== "builder" && user.role !== "admin")) {
    return { ok: false, message: "Sign in with a builder / developer account to submit projects." };
  }
  if (!(await allowRequest("project-submit", 5, 10 * 60_000))) {
    return { ok: false, message: "Too many submissions. Try again in a few minutes." };
  }
  const parsed = projectSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) {
    return { ok: false, message: "Check the highlighted fields.", fieldErrors: errorsFrom(parsed.error) };
  }
  const data = parsed.data;
  const db = await getDb();
  await db.projects.insert({
    id: crypto.randomUUID(),
    builderId: "",
    name: data.name,
    city: data.city,
    locality: data.locality,
    configuration: data.configuration,
    possession: data.possession,
    status: data.status,
    description: data.description,
    approval: "pending",
    companyName: data.companyName,
    inventoryNotes: data.inventoryNotes,
    submittedByUserId: user.id,
    submittedByName: user.name,
    submittedByPhone: user.phone,
    createdAt: new Date().toISOString(),
  });
  await sendEmail({
    subject: `Builder project submitted — ${data.name}`,
    body: `${data.companyName} (${user.name}, ${user.phone}) submitted "${data.name}" in ${data.city}. Review it under Admin → Builders.`,
  });
  revalidatePath("/admin/builders");
  revalidatePath("/account/projects");
  return { ok: true, message: "Project received. Our team will review it and get back to you." };
}

/** Admin approves (linking it to a developer profile) or rejects a submitted project. */
export async function reviewProjectAction(formData: FormData) {
  await requireRole("admin");
  const id = String(formData.get("id"));
  const decision = String(formData.get("decision"));
  const builderId = String(formData.get("builderId") ?? "");
  const db = await getDb();
  const project = await db.projects.get(id);
  if (!project) return;

  if (decision === "approve") {
    const builder = builderId ? await db.builders.get(builderId) : null;
    await db.projects.update(id, { approval: "approved", builderId: builder?.id ?? "" });
    if (builder) {
      await db.builders.update(builder.id, {
        projects: [
          ...builder.projects,
          {
            name: project.name,
            city: project.city,
            configuration: project.configuration,
            possession: project.possession,
          },
        ],
      });
    }
  } else {
    await db.projects.update(id, { approval: "rejected" });
  }
  revalidatePath("/admin/builders");
  revalidatePath("/builders");
  revalidatePath("/account/projects");
}
