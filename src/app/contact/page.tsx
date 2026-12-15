import type { Metadata } from "next";
import { Phone, Mail, MapPin, Clock, MessageCircle } from "lucide-react";
import { ContactForm } from "@/components/contact/contact-form";
import { getSettings } from "@/lib/auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contact us",
  description:
    "Talk to a Delhi NCR property broker — call, WhatsApp or send your requirement for verified listings and site visit coordination.",
};

export default async function ContactPage() {
  const settings = await getSettings();

  return (
    <div className="section py-12">
      <header className="max-w-2xl">
        <p className="eyebrow">Get in touch</p>
        <h1 className="heading-xl mt-3">Tell us what you are looking for</h1>
        <p className="mt-4 text-muted-foreground">
          Share your requirement and a broker will come back with verified options — including
          private owner and builder-floor inventory — usually the same working day.
        </p>
      </header>

      <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_1fr]">
        <div className="card-surface p-7">
          <h2 className="font-display text-xl font-semibold text-navy">Send us a message</h2>
          <div className="mt-6">
            <ContactForm />
          </div>
        </div>

        <div className="space-y-4">
          <div className="card-surface p-7">
            <h2 className="font-display text-xl font-semibold text-navy">Brokerage desk</h2>
            <ul className="mt-5 space-y-4 text-sm">
              <li className="flex items-start gap-3">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-gold" aria-hidden />
                <span>
                  <span className="block text-muted-foreground">Phone</span>
                  <a href={`tel:${settings.phone.replace(/\s/g, "")}`} className="font-medium text-navy hover:text-gold">
                    {settings.phone}
                  </a>
                </span>
              </li>
              <li className="flex items-start gap-3">
                <MessageCircle className="mt-0.5 h-4 w-4 shrink-0 text-gold" aria-hidden />
                <span>
                  <span className="block text-muted-foreground">WhatsApp</span>
                  <a
                    href={`https://wa.me/${settings.whatsapp.replace(/\D/g, "")}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-navy hover:text-gold"
                  >
                    Chat with a broker
                  </a>
                </span>
              </li>
              <li className="flex items-start gap-3">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-gold" aria-hidden />
                <span>
                  <span className="block text-muted-foreground">Email</span>
                  <a href={`mailto:${settings.email}`} className="font-medium text-navy hover:text-gold">
                    {settings.email}
                  </a>
                </span>
              </li>
              <li className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold" aria-hidden />
                <span>
                  <span className="block text-muted-foreground">Office</span>
                  <span className="font-medium text-navy">{settings.address}</span>
                </span>
              </li>
              <li className="flex items-start gap-3">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-gold" aria-hidden />
                <span>
                  <span className="block text-muted-foreground">Working hours</span>
                  <span className="font-medium text-navy">{settings.officeHours}</span>
                </span>
              </li>
            </ul>
          </div>

          <div className="overflow-hidden rounded-2xl border border-border">
            <iframe
              title="Office location map"
              src={settings.mapEmbedUrl}
              width="100%"
              height="320"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="block"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
