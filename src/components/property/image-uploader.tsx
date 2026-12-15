"use client";

import { useRef, useState } from "react";
import { ImagePlus, Loader2, X } from "lucide-react";

/**
 * Uploads photos to /api/upload (Cloudinary when configured) and keeps the resulting
 * URLs in a hidden comma-separated `images` field that the server actions already read.
 */
export function ImageUploader({ name = "images", initial = [] }: { name?: string; initial?: string[] }) {
  const [urls, setUrls] = useState<string[]>(initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const input = useRef<HTMLInputElement>(null);

  async function onFiles(files: FileList | null) {
    if (!files?.length) return;
    setBusy(true);
    setError("");
    const body = new FormData();
    Array.from(files).forEach((file) => body.append("files", file));
    try {
      const response = await fetch("/api/upload", { method: "POST", body });
      const json = (await response.json()) as { data?: string[]; error?: string };
      if (!response.ok || !json.data) throw new Error(json.error ?? "Upload failed.");
      setUrls((current) => [...current, ...json.data!]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  }

  return (
    <div>
      <input type="hidden" name={name} value={urls.join(", ")} />
      <div className="flex flex-wrap gap-3">
        {urls.map((url) => (
          <div key={url} className="relative h-20 w-28 overflow-hidden rounded-lg border border-border bg-cream">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={url} alt="" className="h-full w-full object-cover" />
            <button
              type="button"
              aria-label="Remove photo"
              onClick={() => setUrls((current) => current.filter((entry) => entry !== url))}
              className="absolute right-1 top-1 rounded-full bg-navy/80 p-1 text-white hover:bg-navy"
            >
              <X className="h-3 w-3" aria-hidden />
            </button>
          </div>
        ))}
        <button
          type="button"
          onClick={() => input.current?.click()}
          disabled={busy}
          className="flex h-20 w-28 flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-navy/30 text-xs font-medium text-navy hover:border-gold hover:text-gold disabled:opacity-60"
        >
          {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <ImagePlus className="h-4 w-4" aria-hidden />}
          {busy ? "Uploading…" : "Add photos"}
        </button>
      </div>
      <input
        ref={input}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        className="sr-only"
        aria-label="Upload property photos"
        onChange={(event) => onFiles(event.target.files)}
      />
      <p className="mt-2 text-xs text-muted-foreground">JPG, PNG or WebP, up to 5 MB each. The first photo is the cover.</p>
      {error ? <p className="mt-1 text-xs text-destructive">{error}</p> : null}
    </div>
  );
}
