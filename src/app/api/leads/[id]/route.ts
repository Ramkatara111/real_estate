import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { updateLead } from "@/lib/repo";
import { LEAD_STATUSES } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Unauthorised." }, { status: 401 });
  }

  const { id } = await params;
  let body: { status?: string; note?: string; followUpDate?: string | null };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  if (body.status && !LEAD_STATUSES.includes(body.status as never)) {
    return NextResponse.json({ error: "Unknown lead status." }, { status: 422 });
  }

  const updated = await updateLead(id, {
    status: body.status as never,
    note: body.note,
    followUpDate: body.followUpDate ?? undefined,
  });
  if (!updated) {
    return NextResponse.json({ error: "Lead not found." }, { status: 404 });
  }
  return NextResponse.json({ data: updated });
}
