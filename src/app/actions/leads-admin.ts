"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireRole } from "@/lib/auth";
import { deleteLead, updateLead, createSiteVisit, updateSiteVisit, deleteSiteVisit } from "@/lib/repo";
import { LEAD_STATUSES, type LeadStatus } from "@/lib/types";
import type { ActionState } from "./auth";

export async function updateLeadStatusAction(formData: FormData) {
  await requireRole("admin");
  const id = String(formData.get("id"));
  const status = String(formData.get("status")) as LeadStatus;
  if (!LEAD_STATUSES.includes(status)) return;
  await updateLead(id, { status });
  revalidatePath("/admin/leads");
  revalidatePath("/admin");
}

export async function addLeadNoteAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireRole("admin");
  const id = String(formData.get("id"));
  const text = String(formData.get("note") ?? "").trim();
  const followUpDate = String(formData.get("followUpDate") ?? "");
  const commissionRaw = String(formData.get("commission") ?? "").trim();
  const commission = commissionRaw ? Number(commissionRaw) : undefined;
  if (commission !== undefined && (!Number.isFinite(commission) || commission < 0)) {
    return { ok: false, message: "Enter the commission as a positive number." };
  }
  if (!text && !followUpDate && commission === undefined) {
    return { ok: false, message: "Add a note, a follow-up date or the commission." };
  }
  await updateLead(id, {
    note: text || undefined,
    followUpDate: followUpDate || undefined,
    ...(commission !== undefined ? { commission } : {}),
  });
  revalidatePath("/admin");
  revalidatePath("/admin/leads");
  return { ok: true, message: "Lead updated." };
}

export async function removeLeadAction(formData: FormData) {
  await requireRole("admin");
  await deleteLead(String(formData.get("id")));
  revalidatePath("/admin/leads");
}

const visitSchema = z.object({
  propertyId: z.string().optional().default(""),
  propertyTitle: z.string().trim().min(3, "Enter the property"),
  customerName: z.string().trim().min(2, "Enter the customer name"),
  customerPhone: z.string().trim().min(8, "Enter a phone number"),
  customerEmail: z.string().trim().optional().default(""),
  date: z.string().trim().min(4, "Pick a date"),
  time: z.string().trim().min(2, "Pick a time"),
  notes: z.string().trim().optional().default(""),
});

export async function createSiteVisitAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireRole("admin");
  const parsed = visitSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path.join(".") || "form";
      if (!fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return { ok: false, message: "Check the highlighted fields.", fieldErrors };
  }
  const data = parsed.data;
  await createSiteVisit({
    propertyId: data.propertyId || null,
    propertyTitle: data.propertyTitle,
    customerName: data.customerName,
    customerPhone: data.customerPhone,
    customerEmail: data.customerEmail,
    date: data.date,
    time: data.time,
    status: "scheduled",
    notes: data.notes,
  });
  revalidatePath("/admin/site-visits");
  revalidatePath("/admin");
  return { ok: true, message: "Site visit scheduled." };
}

export async function setSiteVisitStatusAction(formData: FormData) {
  await requireRole("admin");
  const id = String(formData.get("id"));
  const status = String(formData.get("status"));
  await updateSiteVisit(id, { status: status as never });
  revalidatePath("/admin/site-visits");
  revalidatePath("/admin");
}

export async function removeSiteVisitAction(formData: FormData) {
  await requireRole("admin");
  await deleteSiteVisit(String(formData.get("id")));
  revalidatePath("/admin/site-visits");
}
