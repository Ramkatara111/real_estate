import Link from "next/link";

export default function NotFound() {
  return (
    <div className="section flex min-h-[60vh] items-center justify-center py-16 text-center">
      <div>
        <p className="eyebrow">Page not found</p>
        <h1 className="heading-xl mt-3">We could not find that page</h1>
        <p className="mx-auto mt-3 max-w-md text-muted-foreground">
          The listing may have been moved or is no longer published. Browse current inventory or
          tell our team what you are looking for.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href="/properties"
            className="inline-flex h-11 items-center justify-center rounded-full bg-navy px-6 text-sm font-semibold text-white hover:bg-navy-soft"
          >
            Browse properties
          </Link>
          <Link
            href="/contact"
            className="inline-flex h-11 items-center justify-center rounded-full border border-navy/20 px-6 text-sm font-medium text-navy hover:border-navy"
          >
            Contact a broker
          </Link>
        </div>
      </div>
    </div>
  );
}
