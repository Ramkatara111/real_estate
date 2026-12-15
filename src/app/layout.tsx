import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SiteHeader } from "@/components/site/header";
import { SiteFooter } from "@/components/site/footer";
import { WhatsAppFloat } from "@/components/site/whatsapp-float";
import { getCurrentUser, getSettings } from "@/lib/auth";

const inter = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
  display: "swap",
});

const playfair = Playfair_Display({
  variable: "--font-display",
  subsets: ["latin"],
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings();
  const title = `${settings.brandName} — ${settings.tagline}`;
  return {
    metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
    title: { default: title, template: `%s | ${settings.brandName}` },
    description:
      "Independent real estate brokerage across Delhi NCR — Noida, Greater Noida, Gurugram, Delhi, Ghaziabad and Faridabad. Residential, commercial, builder floors and resale advisory.",
    keywords: [
      "flats for sale in Noida",
      "luxury apartments in Gurugram",
      "builder floors in Delhi",
      "DLF properties in Gurgaon",
      "Gaurs apartments in Greater Noida",
      "flats for rent in Noida",
      "commercial properties in Delhi NCR",
      "luxury properties in Greater Noida",
    ],
    openGraph: {
      title,
      description:
        "Verified listings, builder access and site-visit coordination for property buyers and tenants across Delhi NCR.",
      type: "website",
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const [settings, user] = await Promise.all([getSettings(), getCurrentUser()]);

  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${inter.variable} ${playfair.variable} bg-background font-sans text-foreground antialiased`}
      >
        <TooltipProvider>
          <Toaster position="top-right" />
          <div className="flex min-h-screen flex-col">
            <SiteHeader settings={settings} user={user} />
            <main className="flex-1">{children}</main>
            <SiteFooter settings={settings} />
            <WhatsAppFloat settings={settings} />
          </div>
        </TooltipProvider>
      </body>
    </html>
  );
}
