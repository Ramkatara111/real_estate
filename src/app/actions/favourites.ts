"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { toggleFavourite } from "@/lib/repo";

export async function toggleFavouriteAction(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const propertyId = String(formData.get("propertyId"));
  await toggleFavourite(user.id, propertyId);
  revalidatePath("/account/favourites");
  revalidatePath("/properties");
}
