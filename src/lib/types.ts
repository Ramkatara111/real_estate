export type Role = "admin" | "owner" | "customer" | "builder";

export type TransactionType = "buy" | "rent" | "lease";

export type PropertyCategory =
  | "apartment"
  | "luxury-apartment"
  | "builder-floor"
  | "independent-house"
  | "villa"
  | "penthouse"
  | "plot"
  | "residential-land"
  | "office-space"
  | "retail-shop"
  | "showroom"
  | "commercial-plot"
  | "co-working-space"
  | "industrial-property";

export type PropertyStatus = "published" | "pending" | "rejected" | "draft";

export type ListingSource = "broker" | "owner" | "builder";

export type LeadStatus =
  | "new"
  | "contacted"
  | "interested"
  | "site-visit-scheduled"
  | "negotiation"
  | "converted"
  | "lost";

export interface Property {
  id: string;
  title: string;
  slug: string;
  description: string;
  transaction: TransactionType;
  category: PropertyCategory;
  propertyType: "residential" | "commercial" | "land";
  configuration: string;
  bhk: number;
  carpetArea: number;
  superBuiltUpArea: number;
  plotArea: number;
  price: number;
  priceUnit: "total" | "per-sqft" | "per-month";
  furnishing: "unfurnished" | "semi-furnished" | "furnished";
  possessionStatus: "ready-to-move" | "under-construction" | "possession-given";
  availability: string;
  floorInfo: string;
  totalFloors: number;
  facing: string;
  builderId: string | null;
  builderName: string;
  projectName: string;
  city: string;
  sector: string;
  locality: string;
  address: string;
  amenities: string[];
  images: string[];
  videoUrl: string;
  mapLat: number;
  mapLng: number;
  nearby: {
    schools: string[];
    hospitals: string[];
    metro: string[];
    markets: string[];
  };
  reraId: string;
  verified: boolean;
  featured: boolean;
  status: PropertyStatus;
  source: ListingSource;
  submittedByUserId: string | null;
  submittedByName: string;
  submittedByPhone: string;
  createdAt: string;
  updatedAt: string;
}

export interface Builder {
  id: string;
  name: string;
  slug: string;
  logo: string;
  description: string;
  locations: string[];
  established: string;
  website: string;
  affiliationNote: string;
  projects: {
    name: string;
    city: string;
    configuration: string;
    possession: string;
  }[];
  createdAt: string;
}

export interface Project {
  id: string;
  builderId: string;
  name: string;
  city: string;
  locality: string;
  configuration: string;
  possession: string;
  status: "launched" | "under-construction" | "ready" | "sold-out";
  description: string;
  approval?: "pending" | "approved" | "rejected";
  companyName?: string;
  inventoryNotes?: string;
  submittedByUserId?: string | null;
  submittedByName?: string;
  submittedByPhone?: string;
  createdAt: string;
}

export interface Owner {
  id: string;
  name: string;
  organization: string;
  phone: string;
  email: string;
  type: "owner" | "landlord" | "developer" | "builder-sales-rep";
  locality: string;
  inventoryCount: number;
  notes: string;
  createdAt: string;
}

export interface LeadNote {
  id: string;
  text: string;
  createdAt: string;
}

export interface Lead {
  id: string;
  name: string;
  phone: string;
  email: string;
  propertyId: string | null;
  propertyTitle: string;
  intent: TransactionType | "unknown";
  budget: string;
  preferredLocation: string;
  message: string;
  status: LeadStatus;
  notes: LeadNote[];
  followUpDate: string | null;
  commission?: number;
  closedAt?: string | null;
  source: "website" | "whatsapp" | "phone" | "owner-submission";
  createdAt: string;
  updatedAt: string;
}

export interface SiteVisit {
  id: string;
  propertyId: string | null;
  propertyTitle: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  date: string;
  time: string;
  status: "scheduled" | "completed" | "cancelled" | "no-show";
  notes: string;
  createdAt: string;
}

export interface Favourite {
  id: string;
  userId: string;
  propertyId: string;
  createdAt: string;
}

export interface AdminSettings {
  id: string;
  brandName: string;
  tagline: string;
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  officeHours: string;
  mapEmbedUrl: string;
  emailNotifications: boolean;
  demoMode: boolean;
  updatedAt: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  passwordHash: string;
  role: Role;
  createdAt: string;
}

export type SafeUser = Omit<User, "passwordHash">;

export const LEAD_STATUSES: LeadStatus[] = [
  "new",
  "contacted",
  "interested",
  "site-visit-scheduled",
  "negotiation",
  "converted",
  "lost",
];

export const CATEGORY_LABELS: Record<PropertyCategory, string> = {
  apartment: "Apartments",
  "luxury-apartment": "Luxury Apartments",
  "builder-floor": "Builder Floors",
  "independent-house": "Independent Houses",
  villa: "Villas",
  penthouse: "Penthouses",
  plot: "Plots",
  "residential-land": "Residential Land",
  "office-space": "Office Spaces",
  "retail-shop": "Retail Shops",
  showroom: "Showrooms",
  "commercial-plot": "Commercial Plots",
  "co-working-space": "Co-working Spaces",
  "industrial-property": "Industrial Properties",
};

export const RESIDENTIAL_CATEGORIES: PropertyCategory[] = [
  "apartment",
  "luxury-apartment",
  "builder-floor",
  "independent-house",
  "villa",
  "penthouse",
  "plot",
  "residential-land",
];

export const COMMERCIAL_CATEGORIES: PropertyCategory[] = [
  "office-space",
  "retail-shop",
  "showroom",
  "commercial-plot",
  "co-working-space",
  "industrial-property",
];

export const NCR_CITIES = [
  "Delhi",
  "Noida",
  "Greater Noida",
  "Gurugram",
  "Ghaziabad",
  "Faridabad",
  "Indirapuram",
  "Dwarka",
  "South Delhi",
  "New Gurgaon",
] as const;

export type NcrCity = (typeof NCR_CITIES)[number];

export function formatPrice(price: number, unit: Property["priceUnit"] = "total") {
  if (unit === "per-sqft") return `₹${price.toLocaleString("en-IN")} / sq.ft`;
  if (unit === "per-month") return `₹${price.toLocaleString("en-IN")} / month`;
  if (price >= 10000000) return `₹${(price / 10000000).toFixed(2)} Cr`;
  if (price >= 100000) return `₹${(price / 100000).toFixed(1)} L`;
  return `₹${price.toLocaleString("en-IN")}`;
}

export function formatArea(sqft: number) {
  return `${sqft.toLocaleString("en-IN")} sq.ft`;
}
