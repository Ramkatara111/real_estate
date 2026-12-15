"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { createLead, createSiteVisit, getPropertyById } from "@/lib/repo";
import { sendEmail } from "@/lib/notify";
import { getSettings } from "@/lib/auth";
import { allowRequest } from "@/lib/rate-limit";
import type { ActionState } from "./auth";

const enquirySchema = z.object({
  name: z.string().trim().min(2, "Enter your name"),
  phone: z.string().trim().min(8, "Enter a valid phone number"),
  email: z.string().trim().email("Enter a valid email address").or(z.literal("")),
  intent: z.enum(["buy", "rent", "lease", "unknown"]),
  message: z.string().trim().max(2000).optional().default(""),
  propertyId: z.string().optional().default(""),
  request: z.enum(["call-back", "site-visit", "whatsapp", "enquiry"]).default("enquiry"),
  visitDate: z.string().optional().default(""),
  visitTime: z.string().optional().default(""),
  budget: z.string().trim().optional().default(""),
  preferredLocation: z.string().trim().optional().default(""),
});

export async function submitEnquiryAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  if (formData.get("company_website")) {
    // Honeypot filled in by a bot: pretend success, store nothing.
    return { ok: true, message: "Thanks — we will be in touch shortly." };
  }
  if (!(await allowRequest("enquiry", 6, 10 * 60_000))) {
    return { ok: false, message: "Too many requests from your connection. Please try again in a few minutes." };
  }
  const parsed = enquirySchema.safeParse({
    name: formData.get("name"),
    phone: formData.get("phone"),
    email: formData.get("email") ?? "",
    intent: formData.get("intent") ?? "unknown",
    message: formData.get("message") ?? "",
    propertyId: formData.get("propertyId") ?? "",
    request: formData.get("request") ?? "enquiry",
    visitDate: formData.get("visitDate") ?? "",
    visitTime: formData.get("visitTime") ?? "",
    budget: formData.get("budget") ?? "",
    preferredLocation: formData.get("preferredLocation") ?? "",
  });

  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path.join(".") || "form";
      if (!fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return { ok: false, message: "Check the highlighted fields.", fieldErrors };
  }

  const data = parsed.data;
  const property = data.propertyId ? await getPropertyById(data.propertyId) : null;

  const lead = await createLead({
    name: data.name,
    phone: data.phone,
    email: data.email,
    propertyId: property?.id ?? null,
    propertyTitle: property?.title ?? "General enquiry",
    intent: data.intent,
    budget: data.budget,
    preferredLocation: data.preferredLocation,
    message: data.message,
    status: "new",
    followUpDate: null,
    source: data.request === "whatsapp" ? "whatsapp" : "website",
  });

  if (data.request === "site-visit" && data.visitDate && property) {
    await createSiteVisit({
      propertyId: property.id,
      propertyTitle: property.title,
      customerName: data.name,
      customerPhone: data.phone,
      customerEmail: data.email,
      date: data.visitDate,
      time: data.visitTime || "10:00",
      status: "scheduled",
      notes: `Requested via website enquiry panel for "${property.title}".`,
    });
    revalidatePath("/admin/site-visits");
  }

  const settings = await getSettings();
  await sendEmail({
    replyTo: data.email || undefined,
    subject: `New enquiry — ${property?.title ?? "General requirement"}`,
    body: [
      `Name: ${data.name}`,
      `Phone: ${data.phone}`,
      `Email: ${data.email || "not provided"}`,
      `Intent: ${data.intent}`,
      `Property: ${property?.title ?? "General enquiry"}`,
      `Budget: ${data.budget || "not specified"}`,
      `Preferred location: ${data.preferredLocation || "not specified"}`,
      `Request: ${data.request}`,
      `Message: ${data.message || "—"}`,
    ].join("\n"),
  });

  if (data.email) {
    await sendEmail({
      to: data.email,
      subject: `We received your enquiry — ${settings.brandName}`,
      body: `Hi ${data.name.split(" ")[0]},\n\nThanks for your interest in ${property?.title ?? "properties across Delhi NCR"}. A broker from ${settings.brandName} will call you on ${data.phone} shortly.\n\n${settings.brandName}\n${settings.phone}`,
    });
  }

  revalidatePath("/admin/leads");

  return {
    ok: true,
    message: `Thanks ${data.name.split(" ")[0]} — your enquiry is with our broker desk. We will call you on ${data.phone}.`,
  };
}

const contactSchema = z.object({
  name: z.string().trim().min(2, "Enter your name"),
  phone: z.string().trim().min(8, "Enter a valid phone number"),
  email: z.string().trim().email("Enter a valid email address").or(z.literal("")),
  subject: z.string().trim().optional().default(""),
  message: z.string().trim().min(10, "Tell us a little more about your requirement"),
});

export async function submitContactAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  if (formData.get("company_website")) {
    // Honeypot filled in by a bot: pretend success, store nothing.
    return { ok: true, message: "Thanks — we will be in touch shortly." };
  }
  if (!(await allowRequest("enquiry", 6, 10 * 60_000))) {
    return { ok: false, message: "Too many requests from your connection. Please try again in a few minutes." };
  }
  const parsed = contactSchema.safeParse({
    name: formData.get("name"),
    phone: formData.get("phone"),
    email: formData.get("email") ?? "",
    subject: formData.get("subject") ?? "",
    message: formData.get("message"),
  });

  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path.join(".") || "form";
      if (!fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return { ok: false, message: "Check the highlighted fields.", fieldErrors };
  }

  const data = parsed.data;
  await createLead({
    name: data.name,
    phone: data.phone,
    email: data.email,
    propertyId: null,
    propertyTitle: "Website contact form",
    intent: "unknown",
    budget: "",
    preferredLocation: "",
    message: `${data.subject ? `[${data.subject}] ` : ""}${data.message}`,
    status: "new",
    followUpDate: null,
    source: "website",
  });

  const settings = await getSettings();
  await sendEmail({
    subject: `Contact form — ${data.name}`,
    body: `Name: ${data.name}\nPhone: ${data.phone}\nEmail: ${data.email || "not provided"}\nSubject: ${data.subject || "—"}\n\n${data.message}`,
  });

  revalidatePath("/admin/leads");
  return { ok: true, message: "Message received. Our team will call you back shortly." };
}
