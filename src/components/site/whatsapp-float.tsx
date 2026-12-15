"use client";

import { MessageCircle } from "lucide-react";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import type { AdminSettings } from "@/lib/types";

function WhatsAppInner({ settings }: { settings: AdminSettings }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const propertyTitle = searchParams.get("property");

  const message = propertyTitle
    ? `Hello ${settings.brandName}, I would like to know more about "${propertyTitle}".`
    : `Hello ${settings.brandName}, I am looking for a property in Delhi NCR. Please help me with the right options.`;

  const href = `https://wa.me/${settings.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(message)}`;

  return (
    <div className="fixed right-4 bottom-4 z-50 flex flex-col items-end gap-3 sm:right-6 sm:bottom-6">
      <div className="hidden max-w-64 rounded-xl border border-border bg-white px-4 py-3 text-sm text-navy shadow-lg sm:block">
        <p className="font-medium">Talk to a broker</p>
        <p className="text-xs text-muted-foreground">
          Get verified details, pricing and a site visit on {pathname.startsWith("/properties") ? "this property" : "your shortlist"}.
        </p>
      </div>
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with us on WhatsApp"
        className="flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-[0_10px_30px_-8px_rgba(37,211,102,0.7)] transition-transform hover:scale-105 focus-visible:ring-2 focus-visible:ring-[#25D366] focus-visible:ring-offset-2"
      >
        <MessageCircle className="h-6 w-6" aria-hidden />
      </a>
    </div>
  );
}

export function WhatsAppFloat({ settings }: { settings: AdminSettings }) {
  return (
    <Suspense fallback={null}>
      <WhatsAppInner settings={settings} />
    </Suspense>
  );
}
