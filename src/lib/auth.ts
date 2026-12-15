import { cookies } from "next/headers";
import { getDb } from "./db";
import { signJwt, verifyJwt, type JwtPayload } from "./jwt";
import type { Role, SafeUser, User } from "./types";

export const SESSION_COOKIE = "sentinel_session";

export async function createSession(user: User) {
  const token = signJwt({
    sub: user.id,
    email: user.email,
    role: user.role,
    name: user.name,
  });
  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function destroySession() {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
}

export async function getSessionPayload(): Promise<JwtPayload | null> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  return verifyJwt(token);
}

export async function getCurrentUser(): Promise<SafeUser | null> {
  const payload = await getSessionPayload();
  if (!payload) return null;
  const db = await getDb();
  const user = await db.users.get(payload.sub);
  if (!user) return null;
  const { passwordHash: _passwordHash, ...safe } = user;
  return safe;
}

export async function requireUser(): Promise<SafeUser> {
  const user = await getCurrentUser();
  if (!user) throw new Error("UNAUTHENTICATED");
  return user;
}

export async function requireRole(...roles: Role[]): Promise<SafeUser> {
  const user = await requireUser();
  if (!roles.includes(user.role)) throw new Error("FORBIDDEN");
  return user;
}

export async function isAdmin(): Promise<boolean> {
  const user = await getCurrentUser();
  return user?.role === "admin";
}

export async function getSettings(): Promise<AdminSettingsShape> {
  const db = await getDb();
  const settings = await db.settings.get("settings");
  return (
    settings ?? {
      id: "settings",
      brandName: "Sentinel Realty",
      tagline: "Delhi NCR property advisory & brokerage",
      phone: "+91 98100 00000",
      whatsapp: "919810000000",
      email: "connect@sentinelrealty.in",
      address: "Noida, Uttar Pradesh",
      officeHours: "Mon – Sat, 10:00 AM – 7:00 PM",
      mapEmbedUrl: "https://www.google.com/maps?q=28.6270,77.3400&z=12&output=embed",
      emailNotifications: false,
      demoMode: true,
      updatedAt: new Date().toISOString(),
    }
  );
}

type AdminSettingsShape = import("./types").AdminSettings;
