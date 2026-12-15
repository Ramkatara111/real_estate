import { NextResponse } from "next/server";
import { z } from "zod";
import { createLead, createSiteVisit, getPropertyById } from "@/lib/repo";
import { sendEmail } from "@/lib/notify";
import { getSettings } from "@/lib/auth";
import { allowRequest } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

const schema = z.object({
  name: z.string().trim().min(2),
  phone: z.string().trim().min(8),
  email: z.string().trim().email().or(z.literal("")).optional(),
  propertyId: z.string().optional(),
  intent: z.enum(["buy", "rent", "lease", "unknown"]).default("unknown"),
  budget: z.string().optional(),
  preferredLocation: z.string().optional(),
  message: z.string().max(2000).optional(),
  visitDate: z.string().optional(),
  visitTime: z.string().optional(),
});

export async function POST(request: Request) {
  if (!(await allowRequest("api-enquiry", 10, 10 * 60_000))) {
    return NextResponse.json({ error: "Too many requests." }, { status: 429 });
  }
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please check the submitted fields.", fields: parsed.error.flatten().fieldErrors },
      { status: 422 },
    );
  }

  const data = parsed.data;
  const property = data.propertyId ? await getPropertyById(data.propertyId) : null;

  const lead = await createLead({
    name: data.name,
    phone: data.phone,
    email: data.email ?? "",
    propertyId: property?.id ?? null,
    propertyTitle: property?.title ?? "General enquiry",
    intent: data.intent,
    budget: data.budget ?? "",
    preferredLocation: data.preferredLocation ?? "",
    message: data.message ?? "",
    status: "new",
    followUpDate: null,
    source: "website",
  });

  if (data.visitDate && property) {
    await createSiteVisit({
      propertyId: property.id,
      propertyTitle: property.title,
      customerName: data.name,
      customerPhone: data.phone,
      customerEmail: data.email ?? "",
      date: data.visitDate,
      time: data.visitTime || "10:00",
      status: "scheduled",
      notes: "Requested through the enquiry API.",
    });
  }

  const settings = await getSettings();
  await sendEmail({
    subject: `New enquiry — ${property?.title ?? "General requirement"}`,
    body: `Name: ${data.name}\nPhone: ${data.phone}\nEmail: ${data.email || "not provided"}\nIntent: ${data.intent}\nMessage: ${data.message ?? "—"}`,
  });

  return NextResponse.json({ data: { id: lead.id, status: lead.status } }, { status: 201 });
}
