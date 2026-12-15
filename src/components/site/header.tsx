"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X, UserRound, ChevronDown, LogOut, LayoutDashboard, Heart, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { AdminSettings, SafeUser } from "@/lib/types";
import { signOutAction } from "@/app/actions/auth";

const NAV_LINKS = [
  { label: "Buy", href: "/properties?transaction=buy" },
  { label: "Rent", href: "/properties?transaction=rent" },
  { label: "Commercial", href: "/properties?propertyType=commercial" },
  { label: "Builder Floors", href: "/properties?category=builder-floor" },
  { label: "Locations", href: "/locations" },
  { label: "Builders", href: "/builders" },
  { label: "About", href: "/about" },
];

export function SiteHeader({
  settings,
  user,
}: {
  settings: AdminSettings;
  user: SafeUser | null;
}) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isActive = (href: string) =>
    href.split("?")[0] === pathname && href !== "/locations" ? pathname.startsWith(href.split("?")[0]) : false;

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-navy/95 text-white backdrop-blur">
      <div className="section flex h-16 items-center justify-between gap-4 lg:h-20">
        <Link href="/" className="flex items-center gap-3" aria-label={`${settings.brandName} home`}>
          <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-gold/50 bg-white/5 font-display text-lg text-gold">
            SR
          </span>
          <span className="flex flex-col leading-tight">
            <span className="font-display text-lg font-semibold tracking-wide">{settings.brandName}</span>
            <span className="text-[11px] uppercase tracking-[0.18em] text-gold/80">
              Delhi NCR Advisory
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-6 lg:flex" aria-label="Primary">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className={`text-sm font-medium transition-colors hover:text-gold ${
                isActive(link.href) ? "text-gold" : "text-white/80"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Button asChild size="sm" className="hidden rounded-full bg-gold text-navy hover:bg-gold-soft sm:inline-flex">
            <Link href="/list-your-property">List Your Property</Link>
          </Button>

          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  className="flex h-10 items-center gap-2 rounded-full border border-white/20 px-3 text-sm hover:border-gold/60"
                  aria-label="Account menu"
                >
                  <UserRound className="h-4 w-4 text-gold" aria-hidden />
                  <span className="hidden max-w-28 truncate sm:inline">{user.name}</span>
                  <ChevronDown className="h-4 w-4 opacity-70" aria-hidden />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuItem asChild>
                  <Link href="/account">
                    <UserRound className="mr-2 h-4 w-4" aria-hidden /> My account
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/account/favourites">
                    <Heart className="mr-2 h-4 w-4" aria-hidden /> Saved properties
                  </Link>
                </DropdownMenuItem>
                {user.role === "admin" ? (
                  <DropdownMenuItem asChild>
                    <Link href="/admin">
                      <LayoutDashboard className="mr-2 h-4 w-4" aria-hidden /> Admin dashboard
                    </Link>
                  </DropdownMenuItem>
                ) : null}
                {user.role === "owner" || user.role === "builder" ? (
                  <DropdownMenuItem asChild>
                    <Link href="/account/submissions">
                      <ShieldCheck className="mr-2 h-4 w-4" aria-hidden /> My submissions
                    </Link>
                  </DropdownMenuItem>
                ) : null}
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => signOutAction()}>
                  <LogOut className="mr-2 h-4 w-4" aria-hidden /> Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Button asChild size="sm" variant="outline" className="rounded-full border-white/25 bg-transparent text-white hover:bg-white/10 hover:text-white">
              <Link href="/login">Sign in</Link>
            </Button>
          )}

          <button
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/20 lg:hidden"
            onClick={() => setMobileOpen((open) => !open)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" aria-hidden /> : <Menu className="h-5 w-5" aria-hidden />}
          </button>
        </div>
      </div>

      {mobileOpen ? (
        <div className="border-t border-white/10 bg-navy lg:hidden">
          <nav className="section flex flex-col py-4" aria-label="Mobile">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="border-b border-white/5 py-3 text-sm text-white/85 last:border-0"
              >
                {link.label}
              </Link>
            ))}
            <Link
              href="/list-your-property"
              onClick={() => setMobileOpen(false)}
              className="mt-3 rounded-full bg-gold px-5 py-3 text-center text-sm font-semibold text-navy"
            >
              List Your Property
            </Link>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
