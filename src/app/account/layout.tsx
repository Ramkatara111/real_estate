import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

const BASE_NAV = [
  { label: "Overview", href: "/account" },
  { label: "Saved properties", href: "/account/favourites" },
  { label: "My submissions", href: "/account/submissions" },
];

export default async function AccountLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const NAV =
    user.role === "builder"
      ? [...BASE_NAV, { label: "My projects", href: "/account/projects" }]
      : BASE_NAV;

  return (
    <div className="section py-10">
      <header className="border-b border-border pb-5">
        <p className="eyebrow">Your account</p>
        <h1 className="mt-2 font-display text-2xl font-semibold text-navy">{user.name}</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {user.email} · {user.role === "admin" ? "Broker" : user.role === "owner" ? "Property owner" : user.role === "builder" ? "Builder / developer" : "Customer"}
        </p>
        <nav className="mt-4 flex flex-wrap gap-2" aria-label="Account sections">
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
      </header>
      <div className="mt-8">{children}</div>
    </div>
  );
}
