import Link from "next/link";
import { Building2, CheckCircle2, Clock3, IndianRupee, TrendingUp, Users, CalendarCheck, Briefcase } from "lucide-react";
import { dashboardStats, listLeads, listProperties, listSiteVisits } from "@/lib/repo";

export const dynamic = "force-dynamic";

export default async function AdminOverviewPage() {
  const [stats, leads, properties, visits] = await Promise.all([
    dashboardStats(),
    listLeads(),
    listProperties({ includeAllStatuses: true, pageSize: 100 }),
    listSiteVisits(),
  ]);

  const cards = [
    { label: "Total properties", value: stats.totalProperties, icon: Building2 },
    { label: "Active listings", value: stats.activeListings, icon: CheckCircle2 },
    { label: "Pending listings", value: stats.pendingListings, icon: Clock3 },
    { label: "Total enquiries", value: stats.totalLeads, icon: TrendingUp },
    { label: "New leads", value: stats.newLeads, icon: Users },
    { label: "Site visits scheduled", value: stats.siteVisitsScheduled, icon: CalendarCheck },
    { label: "Deals closed", value: stats.dealsClosed, icon: Briefcase },
    { label: "Commission this month", value: `₹${stats.monthlyRevenue.toLocaleString("en-IN")}`, icon: IndianRupee },
  ];

  const pending = properties.items.filter((property) => property.status === "pending");

  return (
    <div className="space-y-8">
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => (
          <div key={card.label} className="card-surface p-5">
            <card.icon className="h-5 w-5 text-gold" aria-hidden />
            <p className="mt-3 font-display text-2xl font-semibold text-navy">{card.value}</p>
            <p className="mt-1 text-sm text-muted-foreground">{card.label}</p>
          </div>
        ))}
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <div className="card-surface p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-navy">Newest enquiries</h2>
            <Link href="/admin/leads" className="text-sm font-medium text-navy hover:text-gold">
              Manage leads
            </Link>
          </div>
          <ul className="mt-4 divide-y divide-border">
            {leads.slice(0, 6).map((lead) => (
              <li key={lead.id} className="flex items-start justify-between gap-4 py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-navy">{lead.name}</p>
                  <p className="truncate text-xs text-muted-foreground">
                    {lead.propertyTitle} · {lead.phone}
                  </p>
                </div>
                <span className="shrink-0 rounded-full bg-cream px-2.5 py-1 text-[11px] font-medium text-navy">
                  {lead.status.replace(/-/g, " ")}
                </span>
              </li>
            ))}
            {leads.length === 0 ? <li className="py-4 text-sm text-muted-foreground">No enquiries yet.</li> : null}
          </ul>
        </div>

        <div className="card-surface p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-navy">Awaiting approval</h2>
            <Link href="/admin/properties?status=pending" className="text-sm font-medium text-navy hover:text-gold">
              Review all
            </Link>
          </div>
          <ul className="mt-4 divide-y divide-border">
            {pending.slice(0, 6).map((property) => (
              <li key={property.id} className="flex items-start justify-between gap-4 py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-navy">{property.title}</p>
                  <p className="truncate text-xs text-muted-foreground">
                    {property.locality}, {property.city} · submitted by {property.submittedByName || "owner"}
                  </p>
                </div>
                <Link
                  href={`/admin/properties/${property.id}/edit`}
                  className="shrink-0 text-xs font-medium text-navy hover:text-gold"
                >
                  Review
                </Link>
              </li>
            ))}
            {pending.length === 0 ? (
              <li className="py-4 text-sm text-muted-foreground">Nothing pending — all caught up.</li>
            ) : null}
          </ul>
        </div>
      </section>

      <section className="card-surface p-6">
        <h2 className="font-display text-lg font-semibold text-navy">Upcoming site visits</h2>
        <ul className="mt-4 divide-y divide-border">
          {visits.slice(0, 6).map((visit) => (
            <li key={visit.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
              <div>
                <p className="text-sm font-medium text-navy">{visit.propertyTitle}</p>
                <p className="text-xs text-muted-foreground">
                  {visit.customerName} · {visit.date} at {visit.time}
                </p>
              </div>
              <span className="rounded-full bg-cream px-2.5 py-1 text-[11px] font-medium text-navy">
                {visit.status}
              </span>
            </li>
          ))}
          {visits.length === 0 ? (
            <li className="py-4 text-sm text-muted-foreground">No site visits scheduled.</li>
          ) : null}
        </ul>
        <Link
          href="/admin/site-visits"
          className="mt-4 inline-flex h-10 items-center justify-center rounded-full border border-navy/20 px-4 text-sm font-medium text-navy hover:border-navy"
        >
          Open site visit planner
        </Link>
      </section>
    </div>
  );
}
