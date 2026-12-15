import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { listLeads } from "@/lib/repo";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Unauthorised." }, { status: 401 });
  }
  const leads = await listLeads();
  return NextResponse.json({ data: leads });
}
