import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { allowRequest } from "@/lib/rate-limit";
import { ALLOWED_IMAGE_TYPES, MAX_UPLOAD_BYTES, storeImage } from "@/lib/storage";

export const dynamic = "force-dynamic";

/** Authenticated image upload. Accepts up to 8 JPG/PNG/WebP files (5 MB each). */
export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Sign in to upload photos." }, { status: 401 });
  }
  if (!(await allowRequest("upload", 20, 60_000))) {
    return NextResponse.json({ error: "Too many uploads. Try again in a minute." }, { status: 429 });
  }

  const form = await request.formData();
  const files = form.getAll("files").filter((entry): entry is File => entry instanceof File);
  if (!files.length) return NextResponse.json({ error: "No files received." }, { status: 400 });
  if (files.length > 8) return NextResponse.json({ error: "Upload at most 8 photos at a time." }, { status: 400 });

  const urls: string[] = [];
  for (const file of files) {
    if (!ALLOWED_IMAGE_TYPES[file.type]) {
      return NextResponse.json({ error: `${file.name}: only JPG, PNG or WebP images are allowed.` }, { status: 415 });
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      return NextResponse.json({ error: `${file.name} is larger than 5 MB.` }, { status: 413 });
    }
    try {
      urls.push(await storeImage(file));
    } catch (error) {
      console.error("[upload]", error);
      return NextResponse.json({ error: "Upload failed. Check the storage settings." }, { status: 502 });
    }
  }
  return NextResponse.json({ data: urls }, { status: 201 });
}
