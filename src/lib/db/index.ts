import type { AdminSettings, Builder, Lead, Owner, Project, Property, SiteVisit, User, Favourite } from "../types";
import { hashPassword } from "../password";
import {
  memoryCollections,
  type Collection,
  type MemoryCollections,
} from "./memory";
import { connectMongo, mongoCollection, mongoSchemas } from "./mongo";
import {
  seedBuilders,
  seedLeads,
  seedOwners,
  seedProjects,
  seedProperties,
  seedSettings,
  seedSiteVisits,
} from "./seed";

export type Collections = {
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

const globalForDb = globalThis as unknown as {
  __ncrCollections?: Collections;
  __ncrSeedPromise?: Promise<void>;
};

function buildMongoCollections(mongoose: Awaited<ReturnType<typeof connectMongo>>): Collections {
  return {
    users: mongoCollection<User>(mongoose, "User", mongoSchemas.users),
    properties: mongoCollection<Property>(mongoose, "Property", mongoSchemas.properties),
    builders: mongoCollection<Builder>(mongoose, "Builder", mongoSchemas.builders),
    projects: mongoCollection<Project>(mongoose, "Project", mongoSchemas.projects),
    owners: mongoCollection<Owner>(mongoose, "Owner", mongoSchemas.owners),
    leads: mongoCollection<Lead>(mongoose, "Lead", mongoSchemas.leads),
    siteVisits: mongoCollection<SiteVisit>(mongoose, "SiteVisit", mongoSchemas.siteVisits),
    favourites: mongoCollection<Favourite>(mongoose, "Favourite", mongoSchemas.favourites),
    settings: mongoCollection<AdminSettings>(mongoose, "AdminSettings", mongoSchemas.settings),
  };
}

export function usingMongo(): boolean {
  return Boolean(process.env.MONGODB_URI);
}

/**
 * Returns the active data layer. Set MONGODB_URI to use MongoDB (Atlas or
 * self-hosted); otherwise the file-backed in-memory store is used so the app
 * runs without external services. Both drivers expose the same API.
 */
export async function getDb(): Promise<Collections> {
  if (globalForDb.__ncrCollections) return globalForDb.__ncrCollections;

  const uri = process.env.MONGODB_URI;
  if (uri) {
    const mongoose = await connectMongo(uri);
    globalForDb.__ncrCollections = buildMongoCollections(mongoose);
  } else {
    globalForDb.__ncrCollections = memoryCollections() as MemoryCollections;
  }

  await ensureSeeded(globalForDb.__ncrCollections);
  return globalForDb.__ncrCollections;
}

export async function ensureSeeded(db: Collections) {
  if (globalForDb.__ncrSeedPromise) return globalForDb.__ncrSeedPromise;
  globalForDb.__ncrSeedPromise = (async () => {
    const settings = await db.settings.get("settings");
    if (!settings) await db.settings.insert(seedSettings);

    if ((await db.properties.count()) === 0) {
      for (const property of seedProperties) await db.properties.insert(property);
    }
    if ((await db.builders.count()) === 0) {
      for (const builder of seedBuilders) await db.builders.insert(builder);
    }
    if ((await db.projects.count()) === 0) {
      for (const project of seedProjects) await db.projects.insert(project);
    }
    if ((await db.owners.count()) === 0) {
      for (const owner of seedOwners) await db.owners.insert(owner);
    }
    if ((await db.leads.count()) === 0) {
      for (const lead of seedLeads) await db.leads.insert(lead);
    }
    if ((await db.siteVisits.count()) === 0) {
      for (const visit of seedSiteVisits) await db.siteVisits.insert(visit);
    }
    if ((await db.users.count()) === 0) {
      await db.users.insert({
        id: "u_admin",
        name: process.env.ADMIN_NAME ?? "Sentinel Realty Desk",
        email: (process.env.ADMIN_EMAIL ?? "admin@sentinelrealty.in").toLowerCase(),
        phone: process.env.ADMIN_PHONE ?? "+91 98100 00000",
        passwordHash: await hashPassword(process.env.ADMIN_PASSWORD ?? "Admin@12345"),
        role: "admin",
        createdAt: new Date().toISOString(),
      });
    }
  })();
  await globalForDb.__ncrSeedPromise;
}
