"use client";

import Image from "next/image";
import { useState } from "react";
import { ChevronLeft, ChevronRight, PlayCircle } from "lucide-react";

export function PropertyGallery({
  images,
  title,
  videoUrl,
}: {
  images: string[];
  title: string;
  videoUrl?: string;
}) {
  const [active, setActive] = useState(0);
  const list = images.length ? images : ["/placeholder.svg"];
  const current = list[Math.min(active, list.length - 1)];

  function move(direction: number) {
    setActive((index) => (index + direction + list.length) % list.length);
  }

  return (
    <div className="space-y-3">
      <div className="relative aspect-[16/10] overflow-hidden rounded-2xl bg-navy/10">
        <Image
          src={current}
          alt={`${title} — photo ${active + 1}`}
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 66vw"
          className="object-cover"
        />
        {videoUrl ? (
          <a
            href={videoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="absolute inset-0 flex items-center justify-center bg-navy/20 transition-colors hover:bg-navy/40"
            aria-label="Play property video"
          >
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-white/90 text-navy">
              <PlayCircle className="h-8 w-8" aria-hidden />
            </span>
          </a>
        ) : null}
        {list.length > 1 ? (
          <>
            <button
              type="button"
              onClick={() => move(-1)}
              aria-label="Previous photo"
              className="absolute top-1/2 left-3 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-navy shadow transition-colors hover:bg-white"
            >
              <ChevronLeft className="h-5 w-5" aria-hidden />
            </button>
            <button
              type="button"
              onClick={() => move(1)}
              aria-label="Next photo"
              className="absolute top-1/2 right-3 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-navy shadow transition-colors hover:bg-white"
            >
              <ChevronRight className="h-5 w-5" aria-hidden />
            </button>
            <span className="absolute right-3 bottom-3 rounded-full bg-navy/80 px-3 py-1 text-xs text-white">
              {active + 1} / {list.length}
            </span>
          </>
        ) : null}
      </div>

      {list.length > 1 ? (
        <div className="grid grid-cols-4 gap-3">
          {list.slice(0, 4).map((image, index) => (
            <button
              key={image}
              type="button"
              onClick={() => setActive(index)}
              aria-label={`Show photo ${index + 1}`}
              className={`relative aspect-[4/3] overflow-hidden rounded-lg border-2 transition-colors ${
                active === index ? "border-gold" : "border-transparent opacity-70 hover:opacity-100"
              }`}
            >
              <Image src={image} alt="" fill sizes="140px" className="object-cover" />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
