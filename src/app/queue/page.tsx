"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { Application } from "@/lib/types";

const QUEUE_STATUSES = new Set(["saved", "drafted", "applying"]);

export default function QueuePage() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/applications")
      .then((response) => response.json())
      .then((data) => setApplications(data.applications ?? []))
      .catch(() => setError("Could not load the queue"));
  }, []);

  const queue = applications.filter((item) => QUEUE_STATUSES.has(item.status));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-4xl">Review queue</h1>
        <p className="mt-2 text-[var(--muted)]">
          Saved roles and drafted packets waiting for you to apply.
        </p>
      </div>
      {error ? <p className="text-sm text-red-700">{error}</p> : null}
      {queue.length === 0 ? (
        <p className="rounded-2xl border border-[var(--line)] bg-[var(--card)] p-6 text-[var(--muted)]">
          Nothing in the queue yet. Open a listing, save it, or draft a packet.
        </p>
      ) : (
        <div className="space-y-3">
          {queue.map((application) => (
            <Link
              key={application.listingId}
              href={`/listings/${application.listingId}`}
              className="block rounded-2xl border border-[var(--line)] bg-white p-5"
            >
              <p className="text-xs uppercase tracking-[0.16em] text-[var(--muted)]">
                {application.status}
              </p>
              <h2 className="mt-1 font-serif text-2xl">
                {application.listing?.title ?? "Listing unavailable"}
              </h2>
              <p className="text-sm text-[var(--muted)]">
                {application.listing?.company ?? application.listingId}
              </p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
