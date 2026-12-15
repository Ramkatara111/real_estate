import { promises as fs } from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { matchesFilter, sortDocuments, type Query, type SortSpec } from "./query";
import type {
  AdminSettings,
  Builder,
  Favourite,
  Lead,
  Owner,
  Project,
  Property,
  SiteVisit,
  User,
} from "../types";

export interface Document {
  id: string;
}

export interface Collection<T extends Document> {
  list(filter?: Query, options?: { sort?: SortSpec; limit?: number; skip?: number }): Promise<T[]>;
  get(id: string): Promise<T | null>;
  findOne(filter: Query): Promise<T | null>;
  insert(doc: Omit<T, "id"> & { id?: string }): Promise<T>;
  update(id: string, patch: Partial<T>): Promise<T | null>;
  remove(id: string): Promise<boolean>;
  count(filter?: Query): Promise<number>;
}

const COLLECTION_NAMES = [
  "users",
  "properties",
  "builders",
  "projects",
  "owners",
  "leads",
  "siteVisits",
  "favourites",
  "settings",
] as const;

export type CollectionName = (typeof COLLECTION_NAMES)[number];

type StoreShape = Record<CollectionName, Document[]>;

const DATA_DIR = path.join(process.cwd(), ".data");
const DATA_FILE = path.join(DATA_DIR, "store.json");

function emptyStore(): StoreShape {
  return {
    users: [],
    properties: [],
    builders: [],
    projects: [],
    owners: [],
    leads: [],
    siteVisits: [],
    favourites: [],
    settings: [],
  };
}

class MemoryStore {
  private store: StoreShape = emptyStore();
  private loaded = false;
  private writing: Promise<void> = Promise.resolve();

  async load() {
    if (this.loaded) return this.store;
    try {
      const raw = await fs.readFile(DATA_FILE, "utf8");
      const parsed = JSON.parse(raw) as Partial<StoreShape>;
      this.store = { ...emptyStore(), ...parsed } as StoreShape;
    } catch {
      this.store = emptyStore();
    }
    this.loaded = true;
    return this.store;
  }

  async persist() {
    this.writing = this.writing.then(async () => {
      await fs.mkdir(DATA_DIR, { recursive: true });
      await fs.writeFile(DATA_FILE, JSON.stringify(this.store, null, 2), "utf8");
    });
    await this.writing;
  }

  collection<T extends Document>(name: CollectionName): Collection<T> {
    const self = this;
    const rows = async () => {
      await self.load();
      return self.store[name] as T[];
    };
    return {
      async list(filter, options) {
        const all = (await rows()).filter((doc) => matchesFilter(doc, filter));
        const sorted = sortDocuments(all as unknown as Record<string, unknown>[], options?.sort) as T[];
        const skip = options?.skip ?? 0;
        const limit = options?.limit ?? sorted.length;
        return sorted.slice(skip, skip + limit);
      },
      async get(id) {
        const all = await rows();
        return all.find((doc) => doc.id === id) ?? null;
      },
      async findOne(filter) {
        const all = await rows();
        return all.find((doc) => matchesFilter(doc, filter)) ?? null;
      },
      async insert(doc) {
        const all = await rows();
        const created = { ...doc, id: doc.id ?? randomUUID() } as T;
        all.push(created);
        await self.persist();
        return created;
      },
      async update(id, patch) {
        const all = await rows();
        const index = all.findIndex((doc) => doc.id === id);
        if (index === -1) return null;
        const updated = { ...all[index], ...patch, id } as T;
        all[index] = updated;
        await self.persist();
        return updated;
      },
      async remove(id) {
        const all = await rows();
        const index = all.findIndex((doc) => doc.id === id);
        if (index === -1) return false;
        all.splice(index, 1);
        await self.persist();
        return true;
      },
      async count(filter) {
        const all = await rows();
        return all.filter((doc) => matchesFilter(doc, filter)).length;
      },
    };
  }
}

const globalForStore = globalThis as unknown as { __ncrMemoryStore?: MemoryStore };

export const memoryStore = globalForStore.__ncrMemoryStore ?? new MemoryStore();
globalForStore.__ncrMemoryStore = memoryStore;

export type MemoryCollections = {
  users: Collection<User>;
  properties: Collection<Property>;
  builders: Collection<Builder>;
  projects: Collection<Project>;
  owners: Collection<Owner>;
  leads: Collection<Lead>;
  siteVisits: Collection<SiteVisit>;
  favourites: Collection<Favourite>;
  settings: Collection<AdminSettings>;
};

export function memoryCollections(): MemoryCollections {
  return {
    users: memoryStore.collection<User>("users"),
    properties: memoryStore.collection<Property>("properties"),
    builders: memoryStore.collection<Builder>("builders"),
    projects: memoryStore.collection<Project>("projects"),
    owners: memoryStore.collection<Owner>("owners"),
    leads: memoryStore.collection<Lead>("leads"),
    siteVisits: memoryStore.collection<SiteVisit>("siteVisits"),
    favourites: memoryStore.collection<Favourite>("favourites"),
    settings: memoryStore.collection<AdminSettings>("settings"),
  };
}
