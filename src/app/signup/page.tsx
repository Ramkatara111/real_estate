import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { AuthForm } from "@/components/auth/auth-form";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Create an account",
  description:
    "Create an account to save properties, submit your own listings and track enquiry status.",
};

export default async function SignUpPage() {
  const user = await getCurrentUser();
  if (user) redirect("/account");

  return (
    <div className="section flex min-h-[70vh] items-center justify-center py-16">
      <div className="w-full max-w-md">
        <div className="card-surface p-8">
          <h1 className="font-display text-2xl font-semibold text-navy">Create your account</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Save properties, list your own inventory and follow your enquiries.
          </p>
          <div className="mt-6">
            <AuthForm mode="sign-up" />
          </div>
        </div>
      </div>
    </div>
  );
}
