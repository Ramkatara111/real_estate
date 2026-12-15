import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser, getSettings } from "@/lib/auth";
import { AuthForm } from "@/components/auth/auth-form";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to your account to save properties and track enquiries.",
};

export default async function LoginPage() {
  const [user, settings] = await Promise.all([getCurrentUser(), getSettings()]);
  if (user) redirect(user.role === "admin" ? "/admin" : "/account");

  return (
    <div className="section flex min-h-[70vh] items-center justify-center py-16">
      <div className="w-full max-w-md">
        <div className="card-surface p-8">
          <h1 className="font-display text-2xl font-semibold text-navy">Sign in</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Access your saved properties, submission status and enquiry history.
          </p>
          <div className="mt-6">
            <AuthForm mode="sign-in" />
          </div>
          {settings.demoMode && !process.env.ADMIN_PASSWORD ? (
          <div className="mt-6 rounded-lg bg-cream/70 p-3 text-xs text-muted-foreground">
            Demo broker login: <span className="font-medium text-navy">admin@sentinelrealty.in</span> /{" "}
            <span className="font-medium text-navy">Admin@12345</span>
          </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
