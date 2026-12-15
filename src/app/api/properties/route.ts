import { NextResponse } from "next/server";
import { listProperties } from "@/lib/repo";
import type { PropertyFilters } from "@/lib/repo";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const params = url.searchParams;

  const filters: PropertyFilters = {
    city: params.get("city") || undefined,
    sector: params.get("sector") || undefined,
    locality: params.get("locality") || undefined,
    category: params.get("category") || undefined,
    transaction: params.get("transaction") || undefined,
    propertyType: params.get("propertyType") || undefined,
    bhk: params.get("bhk") || undefined,
    minPrice: params.get("minPrice") ? Number(params.get("minPrice")) : undefined,
    maxPrice: params.get("maxPrice") ? Number(params.get("maxPrice")) : undefined,
    possession: params.get("possession") || undefined,
    furnishing: params.get("furnishing") || undefined,
    builder: params.get("builder") || undefined,
    keyword: params.get("keyword") || undefined,
    sort: params.get("sort") || undefined,
    page: params.get("page") ? Number(params.get("page")) : 1,
    pageSize: params.get("pageSize") ? Number(params.get("pageSize")) : 12,
  };

  const result = await listProperties(filters);
  return NextResponse.json({
    data: result.items,
    meta: {
      total: result.total,
      page: result.page,
      pageSize: result.pageSize,
      pageCount: result.pageCount,
    },
  });
}
