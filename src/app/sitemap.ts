import type { MetadataRoute } from "next";
import { listBuilders, listProperties } from "@/lib/repo";
import { NCR_CITIES } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:4000";
  const [properties, builders] = await Promise.all([
    listProperties({ pageSize: 500 }),
    listBuilders(),
  ]);

  const staticRoutes = [
    "",
    "/properties",
    "/builders",
    "/locations",
    "/about",
    "/contact",
    "/list-your-property",
    "/login",
    "/signup",
  ].map((route) => ({
    url: `${base}${route}`,
    lastModified: new Date(),
    changeFrequency: route === "" ? ("daily" as const) : ("weekly" as const),
    priority: route === "" ? 1 : 0.7,
  }));

  const locationRoutes = NCR_CITIES.map((city) => ({
    url: `${base}/locations/${city.toLowerCase().replace(/\s+/g, "-")}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: 0.7,
  }));

  const propertyRoutes = properties.items.map((property) => ({
    url: `${base}/properties/${property.slug}`,
    lastModified: new Date(property.updatedAt),
    changeFrequency: "weekly" as const,
    priority: 0.8,
  }));

  const builderRoutes = builders.map((builder) => ({
    url: `${base}/builders/${builder.slug}`,
    lastModified: new Date(builder.createdAt),
    changeFrequency: "monthly" as const,
    priority: 0.6,
  }));

  return [...staticRoutes, ...locationRoutes, ...propertyRoutes, ...builderRoutes];
}
