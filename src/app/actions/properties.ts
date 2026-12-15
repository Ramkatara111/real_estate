"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { requireRole, getCurrentUser } from "@/lib/auth";
import { sendEmail } from "@/lib/notify";
import { allowRequest } from "@/lib/rate-limit";
import type { ActionState } from "./auth";

const propertySchema = z.object({
  title: z.string().trim().min(6, "Enter a property title"),
  description: z.string().trim().min(20, "Add a description of at least 20 characters"),
  transaction: z.enum(["buy", "rent", "lease"]),
  category: z.string().min(1, "Select a property type"),
  configuration: z.string().trim().optional().default(""),
  bhk: z.coerce.number().min(0).max(20).optional().default(0),
  carpetArea: z.coerce.number().min(0).optional().default(0),
  superBuiltUpArea: z.coerce.number().min(0).optional().default(0),
  plotArea: z.coerce.number().min(0).optional().default(0),
  price: z.coerce.number().min(0, "Enter the price"),
  priceUnit: z.enum(["total", "per-sqft", "per-month"]).default("total"),
  furnishing: z.enum(["unfurnished", "semi-furnished", "furnished"]).default("unfurnished"),
  possessionStatus: z
    .enum(["ready-to-move", "under-construction", "possession-given"])
    .default("ready-to-move"),
  availability: z.string().trim().optional().default("available"),
  floorInfo: z.string().trim().optional().default(""),
  totalFloors: z.coerce.number().min(0).optional().default(0),
  facing: z.string().trim().optional().default(""),
  builderId: z.string().optional().default(""),
  projectName: z.string().trim().optional().default(""),
  city: z.string().trim().min(2, "Enter the city"),
  sector: z.string().trim().optional().default(""),
  locality: z.string().trim().optional().default(""),
  address: z.string().trim().optional().default(""),
  amenities: z.string().trim().optional().default(""),
  images: z.string().trim().optional().default(""),
  mapLat: z.coerce.number().optional().default(0),
  mapLng: z.coerce.number().optional().default(0),
  reraId: z.string().trim().optional().default(""),
  verified: z.coerce.boolean().optional().default(false),
  featured: z.coerce.boolean().optional().default(false),
  status: z.enum(["published", "pending", "rejected", "draft"]).default("pending"),
  source: z.enum(["broker", "owner", "builder"]).default("owner"),
  submittedByName: z.string().trim().optional().default(""),
  submittedByPhone: z.string().trim().optional().default(""),
});

function fieldErrorsFrom(error: z.ZodError) {
  const fieldErrors: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "form";
    if (!fieldErrors[key]) fieldErrors[key] = issue.message;
  }
  return fieldErrors;
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

async function uniqueSlug(base: string) {
  const db = await getDb();
  let slug = base;
  let suffix = 1;
  while (await db.properties.findOne({ slug })) {
    suffix += 1;
    slug = `${base}-${suffix}`;
  }
  return slug;
}

function splitList(value: string) {
  return value
    .split(",")
    .map((entry) => entry.trim())
    .filter(Boolean);
}

/** Owner / builder floor submission — always created as pending for admin review. */
export async function submitOwnerPropertyAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const sessionUser = await getCurrentUser();
  if (!sessionUser) {
    return { ok: false, message: "Please sign in or create an account to list a property." };
  }
  if (!(await allowRequest("owner-submit", 5, 10 * 60_000))) {
    return { ok: false, message: "Too many submissions. Please try again in a few minutes." };
  }
  const parsed = propertySchema.safeParse({
    title: formData.get("title"),
    description: formData.get("description"),
    transaction: formData.get("transaction"),
    category: formData.get("category"),
    configuration: formData.get("configuration") ?? "",
    bhk: formData.get("bhk") || 0,
    carpetArea: formData.get("carpetArea") || 0,
    superBuiltUpArea: formData.get("superBuiltUpArea") || 0,
    plotArea: formData.get("plotArea") || 0,
    price: formData.get("price"),
    priceUnit: formData.get("priceUnit") ?? "total",
    furnishing: formData.get("furnishing") ?? "unfurnished",
    possessionStatus: formData.get("possessionStatus") ?? "ready-to-move",
    availability: formData.get("availability") ?? "available",
    floorInfo: formData.get("floorInfo") ?? "",
    totalFloors: formData.get("totalFloors") || 0,
    facing: formData.get("facing") ?? "",
    builderId: "",
    projectName: formData.get("projectName") ?? "",
    city: formData.get("city"),
    sector: formData.get("sector") ?? "",
    locality: formData.get("locality") ?? "",
    address: formData.get("address") ?? "",
    amenities: formData.get("amenities") ?? "",
    images: formData.get("images") ?? "",
    mapLat: formData.get("mapLat") || 0,
    mapLng: formData.get("mapLng") || 0,
    reraId: formData.get("reraId") ?? "",
    verified: false,
    featured: false,
    status: "pending",
    source: formData.get("source") === "builder" ? "builder" : "owner",
    submittedByName: formData.get("submittedByName") ?? "",
    submittedByPhone: formData.get("submittedByPhone") ?? "",
  });

  if (!parsed.success) {
    return {
      ok: false,
      message: "Check the highlighted fields.",
      fieldErrors: fieldErrorsFrom(parsed.error),
    };
  }

  const data = parsed.data;
  const user = sessionUser;
  const db = await getDb();
  const builder = data.builderId ? await db.builders.get(data.builderId) : null;
  const slug = await uniqueSlug(slugify(data.title));

  await db.properties.insert({
    id: crypto.randomUUID(),
    title: data.title,
    slug,
    description: data.description,
    transaction: data.transaction,
    category: data.category as never,
    propertyType: ["office-space", "retail-shop", "showroom", "commercial-plot", "co-working-space", "industrial-property"].includes(
      data.category,
    )
      ? "commercial"
      : ["plot", "residential-land"].includes(data.category)
        ? "land"
        : "residential",
    configuration: data.configuration || (data.bhk ? `${data.bhk} BHK` : ""),
    bhk: data.bhk,
    carpetArea: data.carpetArea,
    superBuiltUpArea: data.superBuiltUpArea,
    plotArea: data.plotArea,
    price: data.price,
    priceUnit: data.priceUnit,
    furnishing: data.furnishing,
    possessionStatus: data.possessionStatus,
    availability: data.availability,
    floorInfo: data.floorInfo,
    totalFloors: data.totalFloors,
    facing: data.facing,
    builderId: data.builderId || null,
    builderName: builder?.name ?? "",
    projectName: data.projectName,
    city: data.city,
    sector: data.sector,
    locality: data.locality || data.sector || data.city,
    address: data.address || `${data.locality || data.sector}, ${data.city}`,
    amenities: splitList(data.amenities),
    images: splitList(data.images),
    videoUrl: "",
    mapLat: data.mapLat,
    mapLng: data.mapLng,
    nearby: { schools: [], hospitals: [], metro: [], markets: [] },
    reraId: data.reraId,
    verified: false,
    featured: false,
    status: "pending",
    source: data.source,
    submittedByUserId: user?.id ?? null,
    submittedByName: data.submittedByName || user?.name || "",
    submittedByPhone: data.submittedByPhone || user?.phone || "",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  });

  await sendEmail({
    subject: `Owner submission received — ${data.title}`,
    body: `${data.submittedByName || "Owner"} submitted "${data.title}" in ${data.city}. Review and approve in the admin dashboard.`,
  });

  revalidatePath("/admin/properties");
  return {
    ok: true,
    message:
      "Submission received. Our broker desk verifies every listing before it goes live — you will hear from us shortly.",
  };
}

export async function createPropertyAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireRole("admin");
  const parsed = propertySchema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) {
    return {
      ok: false,
      message: "Check the highlighted fields.",
      fieldErrors: fieldErrorsFrom(parsed.error),
    };
  }
  const data = parsed.data;
  const db = await getDb();
  const builder = data.builderId ? await db.builders.get(data.builderId) : null;
  const slug = await uniqueSlug(slugify(data.title));

  await db.properties.insert({
    id: crypto.randomUUID(),
    title: data.title,
    slug,
    description: data.description,
    transaction: data.transaction,
    category: data.category as never,
    propertyType: ["office-space", "retail-shop", "showroom", "commercial-plot", "co-working-space", "industrial-property"].includes(
      data.category,
    )
      ? "commercial"
      : ["plot", "residential-land"].includes(data.category)
        ? "land"
        : "residential",
    configuration: data.configuration || (data.bhk ? `${data.bhk} BHK` : ""),
    bhk: data.bhk,
    carpetArea: data.carpetArea,
    superBuiltUpArea: data.superBuiltUpArea,
    plotArea: data.plotArea,
    price: data.price,
    priceUnit: data.priceUnit,
    furnishing: data.furnishing,
    possessionStatus: data.possessionStatus,
    availability: data.availability,
    floorInfo: data.floorInfo,
    totalFloors: data.totalFloors,
    facing: data.facing,
    builderId: data.builderId || null,
    builderName: builder?.name ?? "",
    projectName: data.projectName,
    city: data.city,
    sector: data.sector,
    locality: data.locality || data.sector || data.city,
    address: data.address || `${data.locality || data.sector}, ${data.city}`,
    amenities: splitList(data.amenities),
    images: splitList(data.images),
    videoUrl: "",
    mapLat: data.mapLat,
    mapLng: data.mapLng,
    nearby: { schools: [], hospitals: [], metro: [], markets: [] },
    reraId: data.reraId,
    verified: data.verified,
    featured: data.featured,
    status: data.status,
    source: data.source,
    submittedByUserId: null,
    submittedByName: data.submittedByName,
    submittedByPhone: data.submittedByPhone,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  });

  revalidatePath("/admin/properties");
  revalidatePath("/properties");
  return { ok: true, message: "Property created." };
}

export async function updatePropertyAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireRole("admin");
  const id = String(formData.get("id") ?? "");
  const parsed = propertySchema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) {
    return {
      ok: false,
      message: "Check the highlighted fields.",
      fieldErrors: fieldErrorsFrom(parsed.error),
    };
  }
  const data = parsed.data;
  const db = await getDb();
  const builder = data.builderId ? await db.builders.get(data.builderId) : null;

  await db.properties.update(id, {
    title: data.title,
    description: data.description,
    transaction: data.transaction,
    category: data.category as never,
    configuration: data.configuration,
    bhk: data.bhk,
    carpetArea: data.carpetArea,
    superBuiltUpArea: data.superBuiltUpArea,
    plotArea: data.plotArea,
    price: data.price,
    priceUnit: data.priceUnit,
    furnishing: data.furnishing,
    possessionStatus: data.possessionStatus,
    availability: data.availability,
    floorInfo: data.floorInfo,
    totalFloors: data.totalFloors,
    facing: data.facing,
    builderId: data.builderId || null,
    builderName: builder?.name ?? "",
    projectName: data.projectName,
    city: data.city,
    sector: data.sector,
    locality: data.locality,
    address: data.address,
    amenities: splitList(data.amenities),
    images: splitList(data.images),
    reraId: data.reraId,
    verified: data.verified,
    featured: data.featured,
    status: data.status,
    source: data.source,
    updatedAt: new Date().toISOString(),
  });

  revalidatePath("/admin/properties");
  revalidatePath("/properties");
  return { ok: true, message: "Property updated." };
}

export async function setPropertyStatusAction(formData: FormData) {
  await requireRole("admin");
  const id = String(formData.get("id"));
  const status = String(formData.get("status"));
  const db = await getDb();
  await db.properties.update(id, { status: status as never, updatedAt: new Date().toISOString() });
  revalidatePath("/admin/properties");
  revalidatePath("/properties");
}

export async function togglePropertyFlagAction(formData: FormData) {
  await requireRole("admin");
  const id = String(formData.get("id"));
  const flag = String(formData.get("flag"));
  const db = await getDb();
  const property = await db.properties.get(id);
  if (!property) return;
  const patch =
    flag === "verified"
      ? { verified: !property.verified }
      : { featured: !property.featured };
  await db.properties.update(id, { ...patch, updatedAt: new Date().toISOString() });
  revalidatePath("/admin/properties");
  revalidatePath("/properties");
}

export async function deletePropertyAction(formData: FormData) {
  await requireRole("admin");
  const id = String(formData.get("id"));
  const db = await getDb();
  await db.properties.remove(id);
  revalidatePath("/admin/properties");
  revalidatePath("/properties");
}

const settingsSchema = z.object({
  brandName: z.string().trim().min(2),
  tagline: z.string().trim().optional().default(""),
  phone: z.string().trim().min(6),
  whatsapp: z.string().trim().min(6),
  email: z.string().trim().email(),
  address: z.string().trim().min(4),
  officeHours: z.string().trim().optional().default(""),
  mapEmbedUrl: z.string().trim().optional().default(""),
  emailNotifications: z.coerce.boolean().optional().default(false),
  demoMode: z.coerce.boolean().optional().default(true),
});

export async function updateSettingsAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireRole("admin");
  const parsed = settingsSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) {
    return {
      ok: false,
      message: "Check the highlighted fields.",
      fieldErrors: fieldErrorsFrom(parsed.error),
    };
  }
  const db = await getDb();
  await db.settings.update("settings", {
    ...parsed.data,
    updatedAt: new Date().toISOString(),
  });
  revalidatePath("/", "layout");
  return { ok: true, message: "Settings saved." };
}

const ownerSchema = z.object({
  name: z.string().trim().min(2, "Enter a name"),
  organization: z.string().trim().optional().default(""),
  phone: z.string().trim().min(8, "Enter a phone number"),
  email: z.string().trim().optional().default(""),
  type: z.enum(["owner", "landlord", "developer", "builder-sales-rep"]),
  locality: z.string().trim().optional().default(""),
  inventoryCount: z.coerce.number().min(0).optional().default(0),
  notes: z.string().trim().optional().default(""),
});

export async function createOwnerContactAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireRole("admin");
  const parsed = ownerSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) {
    return {
      ok: false,
      message: "Check the highlighted fields.",
      fieldErrors: fieldErrorsFrom(parsed.error),
    };
  }
  const db = await getDb();
  await db.owners.insert({
    id: crypto.randomUUID(),
    ...parsed.data,
    createdAt: new Date().toISOString(),
  });
  revalidatePath("/admin/contacts");
  return { ok: true, message: "Contact added." };
}

export async function deleteOwnerContactAction(formData: FormData) {
  await requireRole("admin");
  const db = await getDb();
  await db.owners.remove(String(formData.get("id")));
  revalidatePath("/admin/contacts");
}

export async function redirectToProperties() {
  redirect("/admin/properties");
}
