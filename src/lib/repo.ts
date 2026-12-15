import { getDb } from "./db";
import type { Query } from "./db/query";
import type {
  Builder,
  Lead,
  LeadNote,
  LeadStatus,
  Property,
  SiteVisit,
} from "./types";

export interface PropertyFilters {
  city?: string;
  sector?: string;
  locality?: string;
  category?: string;
  transaction?: string;
  propertyType?: string;
  bhk?: string;
  minPrice?: number;
  maxPrice?: number;
  minArea?: number;
  maxArea?: number;
  possession?: string;
  furnishing?: string;
  builder?: string;
  keyword?: string;
  status?: string;
  source?: string;
  sort?: string;
  page?: number;
  pageSize?: number;
  includeAllStatuses?: boolean;
}

export interface PropertyResult {
  items: Property[];
  total: number;
  page: number;
  pageSize: number;
  pageCount: number;
}

function inList(value: string, list: string[]) {
  return list.some((entry) => entry.trim().toLowerCase() === value.trim().toLowerCase());
}

function matchesText(property: Property, keyword: string) {
  const haystack = [
    property.title,
    property.city,
    property.sector,
    property.locality,
    property.projectName,
    property.builderName,
    property.configuration,
    property.description,
  ]
    .join(" ")
    .toLowerCase();
  return keyword
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((term) => haystack.includes(term));
}

/** Strips private owner/submitter contact details from a listing before it is shown publicly. */
export function toPublicProperty(property: Property): Property {
  return {
    ...property,
    submittedByUserId: null,
    submittedByName: "",
    submittedByPhone: "",
  };
}

export async function listProperties(filters: PropertyFilters = {}): Promise<PropertyResult> {
  const db = await getDb();
  const statusFilter: Query = filters.includeAllStatuses
    ? filters.status
      ? { status: filters.status }
      : {}
    : { status: "published" };

  const all = await db.properties.list(statusFilter);

  const filtered = all.filter((property) => {
    if (filters.city && property.city.toLowerCase() !== filters.city.toLowerCase()) return false;
    if (filters.sector && property.sector.toLowerCase() !== filters.sector.toLowerCase()) return false;
    if (filters.locality && property.locality.toLowerCase() !== filters.locality.toLowerCase())
      return false;
    if (filters.category && property.category !== filters.category) return false;
    if (filters.transaction && property.transaction !== filters.transaction) return false;
    if (filters.propertyType && property.propertyType !== filters.propertyType) return false;
    if (filters.builder && property.builderId !== filters.builder) return false;
    if (filters.possession && property.possessionStatus !== filters.possession) return false;
    if (filters.furnishing && property.furnishing !== filters.furnishing) return false;
    if (filters.source && property.source !== filters.source) return false;
    if (filters.bhk && filters.bhk !== "any") {
      const wanted = Number(filters.bhk);
      if (!Number.isNaN(wanted) && property.bhk !== wanted) return false;
    }
    if (filters.minArea && property.carpetArea < filters.minArea) return false;
    if (filters.maxArea && property.carpetArea > filters.maxArea) return false;

    if (filters.minPrice || filters.maxPrice) {
      const min = filters.minPrice ?? 0;
      const max = filters.maxPrice ?? Number.POSITIVE_INFINITY;
      // Rental and lease listings are quoted per month; sale listings in total.
      const monthly = property.transaction === "rent";
      const value = property.price;
      if (monthly) {
        const monthlyMin = min > 0 ? Math.max(min, 1) : 0;
        if (value < monthlyMin || value > max) return false;
      } else {
        if (value < min || value > max) return false;
      }
    }

    if (filters.keyword && !matchesText(property, filters.keyword)) return false;
    return true;
  });

  const sort = filters.sort ?? "newest";
  filtered.sort((a, b) => {
    switch (sort) {
      case "price-asc":
        return a.price - b.price;
      case "price-desc":
        return b.price - a.price;
      case "area-desc":
        return b.carpetArea - a.carpetArea;
      case "featured":
        return (
          Number(b.featured) - Number(a.featured) ||
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
      default:
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    }
  });

  const page = Math.max(1, filters.page ?? 1);
  const pageSize = Math.max(1, filters.pageSize ?? 9);
  const start = (page - 1) * pageSize;
  const items = filtered.slice(start, start + pageSize);

  return {
    items: filters.includeAllStatuses ? items : items.map(toPublicProperty),
    total: filtered.length,
    page,
    pageSize,
    pageCount: Math.max(1, Math.ceil(filtered.length / pageSize)),
  };
}

export async function getPropertyBySlug(
  slug: string,
  options: { includePrivate?: boolean } = {},
): Promise<Property | null> {
  const db = await getDb();
  const property = await db.properties.findOne({ slug });
  if (!property) return null;
  return options.includePrivate ? property : toPublicProperty(property);
}

export async function getPropertyById(id: string): Promise<Property | null> {
  const db = await getDb();
  return db.properties.get(id);
}

export async function listBuilders(): Promise<Builder[]> {
  const db = await getDb();
  return db.builders.list({}, { sort: [{ field: "name", direction: "asc" }] });
}

export async function getBuilderBySlug(slug: string): Promise<Builder | null> {
  const db = await getDb();
  return db.builders.findOne({ slug });
}

export async function listCitiesWithCounts() {
  const result = await listProperties({ pageSize: 500 });
  const counts = new Map<string, number>();
  for (const property of result.items) {
    counts.set(property.city, (counts.get(property.city) ?? 0) + 1);
  }
  return Array.from(counts.entries())
    .map(([city, count]) => ({ city, count }))
    .sort((a, b) => b.count - a.count);
}

export async function listSectors(city?: string) {
  const result = await listProperties({ city, pageSize: 500 });
  return Array.from(new Set(result.items.map((property) => property.sector).filter(Boolean))).sort();
}

export async function listLocalities(city?: string) {
  const result = await listProperties({ city, pageSize: 500 });
  return Array.from(new Set(result.items.map((property) => property.locality).filter(Boolean))).sort();
}

export async function relatedProperties(property: Property, limit = 3): Promise<Property[]> {
  const result = await listProperties({
    city: property.city,
    pageSize: 20,
  });
  return result.items.filter((item) => item.id !== property.id).slice(0, limit);
}

export async function createLead(lead: Omit<Lead, "id" | "createdAt" | "updatedAt" | "notes">) {
  const db = await getDb();
  const now = new Date().toISOString();
  return db.leads.insert({ ...lead, notes: [], createdAt: now, updatedAt: now });
}

export async function updateLead(
  id: string,
  patch: Partial<Lead> & { note?: string },
): Promise<Lead | null> {
  const db = await getDb();
  const { note, ...rest } = patch;
  const current = await db.leads.get(id);
  if (!current) return null;
  let notes: LeadNote[] = current.notes ?? [];
  if (note) {
    notes = [
      ...notes,
      { id: `n_${Date.now()}`, text: note, createdAt: new Date().toISOString() },
    ];
  }
  const closing = rest.status === "converted" && !current.closedAt;
  return db.leads.update(id, {
    ...rest,
    ...(closing ? { closedAt: new Date().toISOString() } : {}),
    ...(rest.status && rest.status !== "converted" ? { closedAt: null } : {}),
    notes,
    updatedAt: new Date().toISOString(),
  });
}

export async function deleteLead(id: string) {
  const db = await getDb();
  return db.leads.remove(id);
}

export async function listLeads(status?: LeadStatus) {
  const db = await getDb();
  const filter: Query = status ? { status } : {};
  return db.leads.list(filter, {
    sort: [{ field: "createdAt", direction: "desc" }],
  });
}

export async function listSiteVisits() {
  const db = await getDb();
  return db.siteVisits.list({}, {
    sort: [{ field: "date", direction: "desc" }],
  });
}

export async function createSiteVisit(visit: Omit<SiteVisit, "id" | "createdAt">) {
  const db = await getDb();
  return db.siteVisits.insert({ ...visit, createdAt: new Date().toISOString() });
}

export async function updateSiteVisit(id: string, patch: Partial<SiteVisit>) {
  const db = await getDb();
  return db.siteVisits.update(id, patch);
}

export async function deleteSiteVisit(id: string) {
  const db = await getDb();
  return db.siteVisits.remove(id);
}

export async function toggleFavourite(userId: string, propertyId: string) {
  const db = await getDb();
  const existing = await db.favourites.findOne({ userId, propertyId });
  if (existing) {
    await db.favourites.remove(existing.id);
    return false;
  }
  await db.favourites.insert({
    userId,
    propertyId,
    createdAt: new Date().toISOString(),
  });
  return true;
}

export async function listFavourites(userId: string): Promise<Property[]> {
  const db = await getDb();
  const favourites = await db.favourites.list({ userId });
  const properties: Property[] = [];
  for (const favourite of favourites) {
    const property = await db.properties.get(favourite.propertyId);
    if (property) properties.push(property);
  }
  return properties;
}

export async function listOwnerContacts() {
  const db = await getDb();
  return db.owners.list({}, { sort: [{ field: "name", direction: "asc" }] });
}

export async function listProjects() {
  const db = await getDb();
  return db.projects.list({}, { sort: [{ field: "createdAt", direction: "desc" }] });
}

export async function dashboardStats() {
  const db = await getDb();
  const [properties, leads, visits, owners] = await Promise.all([
    db.properties.list({}, { sort: [] }),
    db.leads.list({}, { sort: [] }),
    db.siteVisits.list({}, { sort: [] }),
    db.owners.list({}, { sort: [] }),
  ]);
  const monthKey = new Date().toISOString().slice(0, 7);
  // Revenue is the commission you record on each converted lead, counted in the month it closed.
  const monthlyRevenue = leads
    .filter((lead) => lead.status === "converted")
    .filter((lead) => (lead.closedAt ?? lead.updatedAt ?? lead.createdAt).slice(0, 7) === monthKey)
    .reduce((sum, lead) => sum + (lead.commission ?? 0), 0);

  return {
    totalProperties: properties.length,
    activeListings: properties.filter((property) => property.status === "published").length,
    pendingListings: properties.filter((property) => property.status === "pending").length,
    totalLeads: leads.length,
    newLeads: leads.filter((lead) => lead.status === "new").length,
    siteVisitsScheduled: visits.filter((visit) => visit.status === "scheduled").length,
    dealsClosed: leads.filter((lead) => lead.status === "converted").length,
    monthlyRevenue,
    ownerContacts: owners.length,
  };
}

export { inList };
