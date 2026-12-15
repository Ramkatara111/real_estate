import { createHash, randomUUID } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";

export const UPLOAD_DIR = path.join(process.cwd(), ".data", "uploads");
export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
export const ALLOWED_IMAGE_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export function cloudinaryConfigured() {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET,
  );
}

/** Uploads an image to Cloudinary (signed upload) or, without credentials, to the local .data/uploads folder. */
export async function storeImage(file: File): Promise<string> {
  const bytes = Buffer.from(await file.arrayBuffer());

  if (cloudinaryConfigured()) {
    const folder = process.env.CLOUDINARY_FOLDER ?? "ncr-realty";
    const timestamp = Math.floor(Date.now() / 1000).toString();
    const toSign = `folder=${folder}&timestamp=${timestamp}${process.env.CLOUDINARY_API_SECRET}`;
    const signature = createHash("sha1").update(toSign).digest("hex");

    const body = new FormData();
    body.set("file", new Blob([new Uint8Array(bytes)], { type: file.type }), file.name);
    body.set("api_key", process.env.CLOUDINARY_API_KEY!);
    body.set("timestamp", timestamp);
    body.set("folder", folder);
    body.set("signature", signature);

    const response = await fetch(
      `https://api.cloudinary.com/v1_1/${process.env.CLOUDINARY_CLOUD_NAME}/image/upload`,
      { method: "POST", body },
    );
    const json = (await response.json()) as { secure_url?: string; error?: { message: string } };
    if (!response.ok || !json.secure_url) {
      throw new Error(json.error?.message ?? "Cloudinary upload failed");
    }
    return json.secure_url;
  }

  const ext = ALLOWED_IMAGE_TYPES[file.type] ?? "jpg";
  const name = `${Date.now()}-${randomUUID().slice(0, 8)}.${ext}`;
  await fs.mkdir(UPLOAD_DIR, { recursive: true });
  await fs.writeFile(path.join(UPLOAD_DIR, name), bytes);
  return `/api/media/${name}`;
}
