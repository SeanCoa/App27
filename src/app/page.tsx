"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ListingCard } from "@/components/ListingCard";
import type { Application, RankedListing } from "@/lib/types";

type ListingsResponse = {
  total: number;
  fetchedAt: number;
  listings: RankedListing[];
};

export default function HomePage() {
  const [listings, setListings] = useState<ListingsResponse | null>(null);
  const [applications, setApplications] = useState<Application[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([
      fetch("/api/listings?limit=6").then((res) => res.json()),
      fetch("/api/applications").then((res) => res.json()),
    ])
      .then(([listingData, applicationData]) => {
        if (listingData.error) throw new Error(listingData.error);
        setListings(listingData);
        setApplications(applicationData.applications ?? []);
      })
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : "Could not load the desk");
      });
  }, []);

  const drafted = applications.filter((item) =>
    ["saved", "drafted", "applying"].includes(item.status),
  ).length;
  const applied = applications.filter((item) =>
    ["applied", "interviewing", "offer"].includes(item.status),
  ).length;

  return (
    <div className="space-y-10">
      <section className="grid gap-8 lg:grid-cols-[1.3fr_0.7fr]">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-[var(--gold)]">
            Summer 2027 · AI / ML / Data
          </p>
          <h1 className="mt-3 max-w-2xl font-serif text-5xl leading-tight">
            Find the internship, draft the packet, then apply with the answers ready.
          </h1>
          <p className="mt-4 max-w-xl text-lg text-[var(--muted)]">
            Intern Desk pulls live AI listings, scores them against your Notre Dame
            profile, writes a tailored packet, and opens the employer page with
            everything copied for you. You still hit submit.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/listings"
              className="rounded-full bg-[var(--ink)] px-5 py-2.5 text-sm text-[var(--paper)]"
            >
              Browse matches
            </Link>
            <Link
              href="/profile"
              className="rounded-full border border-[var(--line)] px-5 py-2.5 text-sm"
            >
              Finish profile
            </Link>
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
          <Stat label="Open AI matches" value={listings?.total ?? "—"} />
          <Stat label="In queue" value={drafted} />
          <Stat label="Applied" value={applied} />
        </div>
      </section>

      {error ? (
        <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </p>
      ) : null}

      <section>
        <div className="mb-4 flex items-end justify-between">
          <h2 className="font-serif text-3xl">Top matches</h2>
          <Link href="/listings" className="text-sm text-[var(--leaf)]">
            See all
          </Link>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {(listings?.listings ?? []).map((listing) => (
            <ListingCard key={listing.id} listing={listing} />
          ))}
        </div>
        {!listings && !error ? (
          <p className="text-sm text-[var(--muted)]">Loading live listings…</p>
        ) : null}
      </section>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-2xl border border-[var(--line)] bg-[var(--card)] p-5">
      <p className="text-xs uppercase tracking-[0.16em] text-[var(--muted)]">{label}</p>
      <p className="mt-2 font-serif text-4xl">{value}</p>
    </div>
  );
}
