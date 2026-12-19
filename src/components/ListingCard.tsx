import Link from "next/link";
import { formatPosted } from "@/lib/format";
import type { RankedListing } from "@/lib/types";

export function ListingCard({ listing }: { listing: RankedListing }) {
  return (
    <Link
      href={`/listings/${listing.id}`}
      className="block rounded-2xl border border-[var(--line)] bg-white p-5 shadow-[0_1px_0_rgba(20,32,28,0.04)] transition hover:-translate-y-0.5 hover:border-[var(--gold)]"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.16em] text-[var(--muted)]">
            {listing.company}
          </p>
          <h3 className="mt-1 font-serif text-xl text-[var(--ink)]">{listing.title}</h3>
        </div>
        <span className="rounded-full bg-[var(--ink)] px-2.5 py-1 text-xs font-medium text-[var(--paper)]">
          {listing.score}
        </span>
      </div>
      <p className="mt-3 text-sm text-[var(--muted)]">
        {listing.locations.join(" · ") || "Location not listed"} · {formatPosted(listing.postedAt)}
      </p>
      <p className="mt-2 text-sm text-[var(--ink)]/80">
        {listing.reasons.slice(0, 2).join(" · ")}
      </p>
    </Link>
  );
}
