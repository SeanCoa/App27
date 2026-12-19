"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { formatPosted } from "@/lib/format";
import type { Application, Packet, RankedListing } from "@/lib/types";
import { safeHttpUrl } from "@/lib/urls";

export default function ListingDetailPage() {
  const params = useParams<{ id: string }>();
  const [listing, setListing] = useState<RankedListing | null>(null);
  const [application, setApplication] = useState<Application | null>(null);
  const [packet, setPacket] = useState<Packet | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`/api/listings/${params.id}`)
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error ?? "Listing not found");
        setListing(data.listing);
        setApplication(data.application);
        setPacket(data.application?.packet ?? null);
      })
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : "Could not load listing");
      });
  }, [params.id]);

  const applyUrl = useMemo(() => safeHttpUrl(listing?.url), [listing]);

  async function generatePacket() {
    setMessage("");
    const response = await fetch("/api/packets", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ listingId: params.id }),
    });
    const data = await response.json();
    if (!response.ok) {
      setError(data.error ?? "Could not draft packet");
      return;
    }
    setPacket(data.packet);
    setApplication(data.application);
    setMessage("Packet drafted. Review it before you apply.");
  }

  async function savePacket() {
    if (!packet) return;
    const response = await fetch("/api/packets", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ listingId: params.id, packet }),
    });
    const data = await response.json();
    if (!response.ok) {
      setError(data.error ?? "Could not save packet");
      return;
    }
    setPacket(data.packet);
    setApplication(data.application);
    setMessage("Edits saved.");
  }

  async function assistApply() {
    if (!packet || !applyUrl) return;
    await navigator.clipboard.writeText(packet.clipboardText);
    window.open(applyUrl, "_blank", "noopener,noreferrer");
    const nextStatus =
      application && ["applied", "interviewing", "offer", "rejected"].includes(application.status)
        ? application.status
        : "applying";
    const response = await fetch(`/api/applications/${params.id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ status: nextStatus, packet }),
    });
    const data = await response.json();
    if (response.ok) setApplication(data);
    setMessage("Apply page opened and the packet is on your clipboard. Paste answers, then mark this applied.");
  }

  async function mark(status: Application["status"]) {
    const response = await fetch("/api/applications", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ listingId: params.id, status }),
    });
    const data = await response.json();
    if (response.ok) {
      setApplication(data);
      setMessage(`Marked ${status}.`);
    }
  }

  if (error) return <p className="text-red-700">{error}</p>;
  if (!listing) return <p className="text-[var(--muted)]">Loading role…</p>;

  return (
    <div className="space-y-8">
      <Link href="/listings" className="text-sm text-[var(--leaf)]">
        ← Back to listings
      </Link>
      <section className="rounded-3xl border border-[var(--line)] bg-[var(--card)] p-6">
        <p className="text-xs uppercase tracking-[0.16em] text-[var(--muted)]">
          {listing.company}
        </p>
        <h1 className="mt-2 font-serif text-4xl">{listing.title}</h1>
        <p className="mt-3 text-[var(--muted)]">
          {listing.locations.join(" · ") || "Location not listed"} ·{" "}
          {listing.terms.join(", ")} · Posted {formatPosted(listing.postedAt)}
        </p>
        <p className="mt-3 text-sm">
          Match score {listing.score}. {listing.reasons.join(" · ")}
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => void generatePacket()}
            className="rounded-full bg-[var(--ink)] px-4 py-2 text-sm text-[var(--paper)]"
          >
            {packet ? "Regenerate packet" : "Draft packet"}
          </button>
          <button
            type="button"
            onClick={() => void mark("saved")}
            className="rounded-full border border-[var(--line)] px-4 py-2 text-sm"
          >
            Save to queue
          </button>
          {applyUrl ? (
            <a
              href={applyUrl}
              target="_blank"
              rel="noreferrer"
              className="rounded-full border border-[var(--line)] px-4 py-2 text-sm"
            >
              Open posting
            </a>
          ) : null}
        </div>
        {application ? (
          <p className="mt-3 text-sm text-[var(--muted)]">Status: {application.status}</p>
        ) : null}
        {message ? <p className="mt-3 text-sm text-[var(--leaf)]">{message}</p> : null}
      </section>

      {packet ? (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-serif text-3xl">Application packet</h2>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => void savePacket()}
                className="rounded-full border border-[var(--line)] px-4 py-2 text-sm"
              >
                Save edits
              </button>
              <button
                type="button"
                onClick={() => void assistApply()}
                className="rounded-full bg-[var(--leaf)] px-4 py-2 text-sm text-white"
              >
                Assist apply
              </button>
              <button
                type="button"
                onClick={() => void mark("applied")}
                className="rounded-full border border-[var(--line)] px-4 py-2 text-sm"
              >
                Mark applied
              </button>
            </div>
          </div>
          <Field
            label="Cover letter"
            value={packet.coverLetter}
            onChange={(coverLetter) => setPacket({ ...packet, coverLetter })}
          />
          <Field
            label="Why this company"
            value={packet.whyCompany}
            onChange={(whyCompany) => setPacket({ ...packet, whyCompany })}
          />
          <Field
            label="Why this role"
            value={packet.whyRole}
            onChange={(whyRole) => setPacket({ ...packet, whyRole })}
          />
          {packet.shortAnswers.map((item, index) => (
            <Field
              key={item.question}
              label={item.question}
              value={item.answer}
              onChange={(answer) => {
                const shortAnswers = packet.shortAnswers.map((entry, entryIndex) =>
                  entryIndex === index ? { ...entry, answer } : entry,
                );
                setPacket({ ...packet, shortAnswers });
              }}
            />
          ))}
        </section>
      ) : null}
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="block rounded-2xl border border-[var(--line)] bg-white p-4">
      <span className="text-xs uppercase tracking-[0.16em] text-[var(--muted)]">{label}</span>
      <textarea
        value={value}
        onChange={(event) => onChange(event.target.value)}
        rows={Math.min(12, Math.max(4, value.split("\n").length + 1))}
        className="mt-2 w-full resize-y rounded-xl border border-[var(--line)] px-3 py-2 text-sm leading-6"
      />
    </label>
  );
}
