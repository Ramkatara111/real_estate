"use client";

import { useFormStatus } from "react-dom";
import { Heart } from "lucide-react";
import { toggleFavouriteAction } from "@/app/actions/favourites";

export function FavouriteButton({
  propertyId,
  saved,
  signedIn,
}: {
  propertyId: string;
  saved: boolean;
  signedIn: boolean;
}) {
  return (
    <form action={toggleFavouriteAction}>
      <input type="hidden" name="propertyId" value={propertyId} />
      <SubmitHeart saved={saved} signedIn={signedIn} />
    </form>
  );
}

function SubmitHeart({ saved, signedIn }: { saved: boolean; signedIn: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      aria-pressed={saved}
      aria-label={saved ? "Remove from saved properties" : "Save this property"}
      className={`inline-flex h-10 items-center gap-1.5 rounded-full border px-4 text-sm font-medium transition-colors disabled:opacity-60 ${
        saved
          ? "border-gold bg-gold/10 text-navy"
          : "border-border bg-white text-navy hover:border-navy/40"
      }`}
    >
      <Heart className={`h-4 w-4 ${saved ? "fill-gold text-gold" : ""}`} aria-hidden />
      {saved ? "Saved" : signedIn ? "Save" : "Sign in to save"}
    </button>
  );
}
