import type { Collection, Document } from "./memory";
import type { Query, SortSpec } from "./query";

type MongooseModule = typeof import("mongoose");

let mongooseRef: MongooseModule | null = null;

export async function connectMongo(uri: string) {
  if (!mongooseRef) {
    mongooseRef = (await import("mongoose")).default;
  }
  if (mongooseRef.connection.readyState === 0) {
    await mongooseRef.connect(uri, { dbName: "ncr_realty" });
  }
  return mongooseRef;
}

function sortSpec(sort?: SortSpec): Record<string, 1 | -1> | undefined {
  if (!sort?.length) return undefined;
  const result: Record<string, 1 | -1> = {};
  for (const { field, direction } of sort) result[field] = direction === "asc" ? 1 : -1;
  return result;
}

/**
 * MongoDB adapter. Documents use a string `id` primary key so the shape is
 * identical to the in-memory driver and both can be swapped freely.
 */
export function mongoCollection<T extends Document>(
  mongoose: MongooseModule,
  modelName: string,
  schemaDefinition: Record<string, unknown>,
): Collection<T> {
  const schema = new mongoose.Schema(schemaDefinition, { _id: false, strict: false });
  const model = mongoose.models[modelName] ?? mongoose.model(modelName, schema);

  return {
    async list(filter?: Query, options?: { sort?: SortSpec; limit?: number; skip?: number }) {
      let cursor = model.find(filter ?? {});
      if (options?.sort) cursor = cursor.sort(sortSpec(options.sort) as never);
      if (options?.skip) cursor = cursor.skip(options.skip);
      if (options?.limit) cursor = cursor.limit(options.limit);
      const docs = await cursor.lean();
      return docs as unknown as T[];
    },
    async get(id: string) {
      const doc = await model.findOne({ id }).lean();
      return (doc as unknown as T) ?? null;
    },
    async findOne(filter: Query) {
      const doc = await model.findOne(filter).lean();
      return (doc as unknown as T) ?? null;
    },
    async insert(doc) {
      const created = { ...doc, id: doc.id ?? crypto.randomUUID() };
      await model.create(created);
      return created as T;
    },
    async update(id: string, patch: Partial<T>) {
      const updated = await model
        .findOneAndUpdate({ id }, { $set: patch }, { new: true })
        .lean();
      return (updated as unknown as T) ?? null;
    },
    async remove(id: string) {
      const result = await model.deleteOne({ id });
      return (result.deletedCount ?? 0) > 0;
    },
    async count(filter?: Query) {
      return model.countDocuments(filter ?? {});
    },
  };
}

export const mongoSchemas = {
  users: {
    id: { type: String, required: true, index: true },
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    phone: { type: String, default: "" },
    passwordHash: { type: String, required: true },
    role: { type: String, default: "customer" },
    createdAt: { type: String, default: "" },
  },
  properties: {
    id: { type: String, required: true, index: true },
    title: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    description: { type: String, default: "" },
    transaction: { type: String, default: "buy" },
    category: { type: String, default: "apartment" },
    propertyType: { type: String, default: "residential" },
    configuration: { type: String, default: "" },
    bhk: { type: Number, default: 0 },
    carpetArea: { type: Number, default: 0 },
    superBuiltUpArea: { type: Number, default: 0 },
    plotArea: { type: Number, default: 0 },
    price: { type: Number, default: 0 },
    priceUnit: { type: String, default: "total" },
    furnishing: { type: String, default: "unfurnished" },
    possessionStatus: { type: String, default: "ready-to-move" },
    availability: { type: String, default: "available" },
    floorInfo: { type: String, default: "" },
    totalFloors: { type: Number, default: 0 },
    facing: { type: String, default: "" },
    builderId: { type: String, default: null },
    builderName: { type: String, default: "" },
    projectName: { type: String, default: "" },
    city: { type: String, default: "" },
    sector: { type: String, default: "" },
    locality: { type: String, default: "" },
    address: { type: String, default: "" },
    amenities: { type: [String], default: [] },
    images: { type: [String], default: [] },
    videoUrl: { type: String, default: "" },
    mapLat: { type: Number, default: 0 },
    mapLng: { type: Number, default: 0 },
    nearby: { type: Object, default: {} },
    reraId: { type: String, default: "" },
    verified: { type: Boolean, default: false },
    featured: { type: Boolean, default: false },
    status: { type: String, default: "published" },
    source: { type: String, default: "broker" },
    submittedByUserId: { type: String, default: null },
    submittedByName: { type: String, default: "" },
    submittedByPhone: { type: String, default: "" },
    createdAt: { type: String, default: "" },
    updatedAt: { type: String, default: "" },
  },
  builders: {
    id: { type: String, required: true, index: true },
    name: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    logo: { type: String, default: "" },
    description: { type: String, default: "" },
    locations: { type: [String], default: [] },
    established: { type: String, default: "" },
    website: { type: String, default: "" },
    affiliationNote: { type: String, default: "" },
    projects: { type: [Object], default: [] },
    createdAt: { type: String, default: "" },
  },
  projects: {
    id: { type: String, required: true, index: true },
    builderId: { type: String, default: "" },
    name: { type: String, default: "" },
    city: { type: String, default: "" },
    locality: { type: String, default: "" },
    configuration: { type: String, default: "" },
    possession: { type: String, default: "" },
    status: { type: String, default: "launched" },
    description: { type: String, default: "" },
    approval: { type: String, default: "approved" },
    companyName: { type: String, default: "" },
    inventoryNotes: { type: String, default: "" },
    submittedByUserId: { type: String, default: null },
    submittedByName: { type: String, default: "" },
    submittedByPhone: { type: String, default: "" },
    createdAt: { type: String, default: "" },
  },
  owners: {
    id: { type: String, required: true, index: true },
    name: { type: String, default: "" },
    organization: { type: String, default: "" },
    phone: { type: String, default: "" },
    email: { type: String, default: "" },
    type: { type: String, default: "owner" },
    locality: { type: String, default: "" },
    inventoryCount: { type: Number, default: 0 },
    notes: { type: String, default: "" },
    createdAt: { type: String, default: "" },
  },
  leads: {
    id: { type: String, required: true, index: true },
    name: { type: String, default: "" },
    phone: { type: String, default: "" },
    email: { type: String, default: "" },
    propertyId: { type: String, default: null },
    propertyTitle: { type: String, default: "" },
    intent: { type: String, default: "unknown" },
    budget: { type: String, default: "" },
    preferredLocation: { type: String, default: "" },
    message: { type: String, default: "" },
    status: { type: String, default: "new" },
    notes: { type: [Object], default: [] },
    followUpDate: { type: String, default: null },
    commission: { type: Number, default: 0 },
    closedAt: { type: String, default: null },
    source: { type: String, default: "website" },
    createdAt: { type: String, default: "" },
    updatedAt: { type: String, default: "" },
  },
  siteVisits: {
    id: { type: String, required: true, index: true },
    propertyId: { type: String, default: null },
    propertyTitle: { type: String, default: "" },
    customerName: { type: String, default: "" },
    customerPhone: { type: String, default: "" },
    customerEmail: { type: String, default: "" },
    date: { type: String, default: "" },
    time: { type: String, default: "" },
    status: { type: String, default: "scheduled" },
    notes: { type: String, default: "" },
    createdAt: { type: String, default: "" },
  },
  favourites: {
    id: { type: String, required: true, index: true },
    userId: { type: String, default: "" },
    propertyId: { type: String, default: "" },
    createdAt: { type: String, default: "" },
  },
  settings: {
    id: { type: String, required: true, index: true },
    brandName: { type: String, default: "" },
    tagline: { type: String, default: "" },
    phone: { type: String, default: "" },
    whatsapp: { type: String, default: "" },
    email: { type: String, default: "" },
    address: { type: String, default: "" },
    officeHours: { type: String, default: "" },
    mapEmbedUrl: { type: String, default: "" },
    emailNotifications: { type: Boolean, default: false },
    demoMode: { type: Boolean, default: true },
    updatedAt: { type: String, default: "" },
  },
};
