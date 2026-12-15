import { NextResponse } from "next/server";
import { getPropertyBySlug } from "@/lib/repo";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  const property = await getPropertyBySlug(slug);
  if (!property || property.status !== "published") {
    return NextResponse.json({ error: "Property not found." }, { status: 404 });
  }
  return NextResponse.json({ data: property });
}
