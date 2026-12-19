"use client";

import { FormEvent, useEffect, useState } from "react";
import { ListingCard } from "@/components/ListingCard";
import type { RankedListing } from "@/lib/types";

export default function ListingsPage() {
  const [query, setQuery] = useState("");
  const [location, setLocation] = useState("");
  const [undergrad, setUndergrad] = useState(true);
  const [listings, setListings] = useState<RankedListing[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function load(nextQuery = query, nextLocation = location, nextUndergrad = undergrad) {
    setLoading(true);
    setError("");
    const params = new URLSearchParams({
      q: nextQuery,
      location: nextLocation,
      undergrad: nextUndergrad ? "1" : "0",
      limit: "40",
    });
    try {
      const response = await fetch(`/api/listings?${params}`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Could not load listings");
      setListings(data.listings);
      setTotal(data.total);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load listings");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
    // Initial load only.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    void load();
  }

  async function refresh() {
    setLoading(true);
    await fetch("/api/listings", { method: "POST" });
    await load();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-4xl">AI internship listings</h1>
          <p className="mt-2 text-[var(--muted)]">
            {total} Summer 2027 AI / ML / data roles after filters.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void refresh()}
          className="rounded-full border border-[var(--line)] px-4 py-2 text-sm"
        >
          Refresh listings
        </button>
      </div>

      <form
        onSubmit={onSubmit}
        className="grid gap-3 rounded-2xl border border-[var(--line)] bg-[var(--card)] p-4 md:grid-cols-[1fr_1fr_auto_auto]"
      >
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search company or title"
          className="rounded-xl border border-[var(--line)] px-3 py-2"
        />
        <input
          value={location}
          onChange={(event) => setLocation(event.target.value)}
          placeholder="Location, e.g. Chicago or Remote"
          className="rounded-xl border border-[var(--line)] px-3 py-2"
        />
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={undergrad}
            onChange={(event) => setUndergrad(event.target.checked)}
          />
          Bachelor&apos;s only
        </label>
        <button
          type="submit"
          className="rounded-full bg-[var(--ink)] px-4 py-2 text-sm text-[var(--paper)]"
        >
          Filter
        </button>
      </form>

      {error ? <p className="text-sm text-red-700">{error}</p> : null}
      {loading ? <p className="text-sm text-[var(--muted)]">Loading listings…</p> : null}

      <div className="grid gap-4 md:grid-cols-2">
        {listings.map((listing) => (
          <ListingCard key={listing.id} listing={listing} />
        ))}
      </div>
    </div>
  );
}
