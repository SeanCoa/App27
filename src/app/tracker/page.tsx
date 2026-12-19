"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { APPLICATION_STATUSES, type Application, type ApplicationStatus } from "@/lib/types";

export default function TrackerPage() {
  const [applications, setApplications] = useState<Application[]>([]);

  async function load() {
    const response = await fetch("/api/applications");
    const data = await response.json();
    setApplications(data.applications ?? []);
  }

  useEffect(() => {
    void load();
  }, []);

  async function updateStatus(listingId: string, status: ApplicationStatus) {
    await fetch(`/api/applications/${listingId}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ status }),
    });
    await load();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-4xl">Application tracker</h1>
        <p className="mt-2 text-[var(--muted)]">
          Move roles as you apply, interview, and hear back.
        </p>
      </div>
      <div className="grid gap-4 lg:grid-cols-4">
        {APPLICATION_STATUSES.filter((status) => status !== "skipped").map((status) => {
          const items = applications.filter((item) => item.status === status);
          return (
            <section
              key={status}
              className="rounded-2xl border border-[var(--line)] bg-[var(--card)] p-4"
            >
              <h2 className="text-sm uppercase tracking-[0.16em] text-[var(--muted)]">
                {status} · {items.length}
              </h2>
              <div className="mt-3 space-y-3">
                {items.map((application) => (
                  <article key={application.listingId} className="rounded-xl bg-white p-3">
                    <Link href={`/listings/${application.listingId}`} className="font-medium">
                      {application.listing?.company ?? "Unknown company"}
                    </Link>
                    <p className="text-sm text-[var(--muted)]">
                      {application.listing?.title ?? application.listingId}
                    </p>
                    <select
                      value={application.status}
                      onChange={(event) =>
                        void updateStatus(
                          application.listingId,
                          event.target.value as ApplicationStatus,
                        )
                      }
                      className="mt-2 w-full rounded-lg border border-[var(--line)] px-2 py-1 text-sm"
                    >
                      {APPLICATION_STATUSES.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                  </article>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
