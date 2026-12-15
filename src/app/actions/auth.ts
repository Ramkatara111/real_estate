"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { createSession, destroySession, getCurrentUser } from "@/lib/auth";
import { hashPassword, verifyPassword } from "@/lib/password";
import { allowRequest } from "@/lib/rate-limit";
import type { Role } from "@/lib/types";

export type ActionState = {
  ok: boolean;
  message?: string;
  fieldErrors?: Record<string, string>;
};

const signInSchema = z.object({
  email: z.string().trim().min(1, "Email is required").email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

const signUpSchema = z.object({
  name: z.string().trim().min(2, "Enter your full name"),
  email: z.string().trim().min(1, "Email is required").email("Enter a valid email address"),
  phone: z.string().trim().min(8, "Enter a valid phone number"),
  password: z.string().min(8, "Use at least 8 characters"),
  role: z.enum(["customer", "owner", "builder"]),
});

function flatten(error: z.ZodError): Record<string, string> {
  const fieldErrors: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "form";
    if (!fieldErrors[key]) fieldErrors[key] = issue.message;
  }
  return fieldErrors;
}

export async function signInAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  if (!(await allowRequest("sign-in", 10, 10 * 60_000))) {
    return { ok: false, message: "Too many attempts. Please wait a few minutes and try again." };
  }
  const parsed = signInSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return { ok: false, message: "Check the highlighted fields.", fieldErrors: flatten(parsed.error) };
  }

  const db = await getDb();
  const user = await db.users.findOne({ email: parsed.data.email.toLowerCase() });
  if (!user || !(await verifyPassword(parsed.data.password, user.passwordHash))) {
    return { ok: false, message: "Email or password is incorrect." };
  }

  await createSession(user);
  redirect(user.role === "admin" ? "/admin" : "/account");
}

export async function signUpAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  if (!(await allowRequest("sign-up", 5, 30 * 60_000))) {
    return { ok: false, message: "Too many sign-ups from your connection. Please try again later." };
  }
  const parsed = signUpSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    phone: formData.get("phone"),
    password: formData.get("password"),
    role: formData.get("role"),
  });
  if (!parsed.success) {
    return { ok: false, message: "Check the highlighted fields.", fieldErrors: flatten(parsed.error) };
  }

  const db = await getDb();
  const email = parsed.data.email.toLowerCase();
  if (await db.users.findOne({ email })) {
    return { ok: false, fieldErrors: { email: "An account with this email already exists." } };
  }

  await db.users.insert({
    id: crypto.randomUUID(),
    name: parsed.data.name,
    email,
    phone: parsed.data.phone,
    passwordHash: await hashPassword(parsed.data.password),
    role: parsed.data.role as Role,
    createdAt: new Date().toISOString(),
  });

  const user = await db.users.findOne({ email });
  if (user) await createSession(user);
  redirect("/account?welcome=1");
}

export async function changePasswordAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const current = await getCurrentUser();
  if (!current) return { ok: false, message: "Please sign in again." };
  const oldPassword = String(formData.get("currentPassword") ?? "");
  const newPassword = String(formData.get("newPassword") ?? "");
  if (newPassword.length < 10) {
    return { ok: false, fieldErrors: { newPassword: "Use at least 10 characters." } };
  }
  const db = await getDb();
  const user = await db.users.get(current.id);
  if (!user || !(await verifyPassword(oldPassword, user.passwordHash))) {
    return { ok: false, fieldErrors: { currentPassword: "Current password is incorrect." } };
  }
  await db.users.update(user.id, { passwordHash: await hashPassword(newPassword) });
  return { ok: true, message: "Password updated." };
}

export async function signOutAction() {
  await destroySession();
  redirect("/");
}
