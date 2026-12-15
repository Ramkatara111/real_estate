import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { verifyPassword } from "@/lib/password";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Broker dashboard",
  robots: { index: false, follow: false },
};

const NAV = [
  { label: "Overview", href: "/admin" },
  { label: "Properties", href: "/admin/properties" },
  { label: "Leads", href: "/admin/leads" },
  { label: "Site visits", href: "/admin/site-visits" },
  { label: "Builders", href: "/admin/builders" },
  { label: "Contacts", href: "/admin/contacts" },
  { label: "Settings", href: "/admin/settings" },
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "admin") redirect("/account");
  const record = await (await getDb()).users.get(user.id);
  const defaultPassword = record ? await verifyPassword("Admin@12345", record.passwordHash) : false;

  return (
    <div className="bg-cream/50 py-8">
      <div className="section">
        <div className="flex flex-col gap-4 border-b border-border pb-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="eyebrow">Broker CRM</p>
            <h1 className="mt-2 font-display text-2xl font-semibold text-navy">
              {user.name}&apos;s workspace
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Manage listings, enquiries, site visits and owner contacts from one desk.
            </p>
          </div>
          <nav className="flex flex-wrap gap-2" aria-label="Dashboard sections">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rounded-full border border-border bg-white px-4 py-2 text-sm font-medium text-navy transition-colors hover:border-navy/40"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
        {defaultPassword ? (
          <div role="alert" className="mt-4 rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
            You are still using the default admin password. Change it under{" "}
            <Link href="/admin/settings" className="font-semibold underline">
              Settings
            </Link>{" "}
            before going live.
          </div>
        ) : null}
        <div className="mt-6">{children}</div>
      </div>
    </div>
  );
}
