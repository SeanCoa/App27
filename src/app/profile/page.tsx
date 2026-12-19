"use client";

import { FormEvent, useEffect, useState } from "react";
import type { Profile } from "@/lib/types";

export default function ProfilePage() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetch("/api/profile")
      .then((response) => response.json())
      .then((data: Profile) => setProfile(data));
  }, []);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (!profile) return;
    const response = await fetch("/api/profile", {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(profile),
    });
    const data = (await response.json()) as Profile;
    setProfile(data);
    setMessage("Profile saved. New packets will use these details.");
  }

  if (!profile) return <p className="text-[var(--muted)]">Loading profile…</p>;

  return (
    <form onSubmit={(event) => void onSubmit(event)} className="space-y-6">
      <div>
        <h1 className="font-serif text-4xl">Profile</h1>
        <p className="mt-2 max-w-2xl text-[var(--muted)]">
          Packets are written from this page. Resume details are prefilled. Add work
          authorization before you apply. This repo is public, so keep private
          contact details in the running app rather than in git.
        </p>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <TextField label="Full name" value={profile.fullName} onChange={(fullName) => setProfile({ ...profile, fullName })} />
        <TextField label="Email" value={profile.email} onChange={(email) => setProfile({ ...profile, email })} />
        <TextField label="Phone" value={profile.phone} onChange={(phone) => setProfile({ ...profile, phone })} />
        <TextField label="Location" value={profile.location} onChange={(location) => setProfile({ ...profile, location })} />
        <TextField label="School" value={profile.school} onChange={(school) => setProfile({ ...profile, school })} />
        <TextField label="Graduation" value={profile.graduation} onChange={(graduation) => setProfile({ ...profile, graduation })} />
        <TextField label="Degree" value={profile.degree} onChange={(degree) => setProfile({ ...profile, degree })} />
        <TextField label="GPA" value={profile.gpa} onChange={(gpa) => setProfile({ ...profile, gpa })} />
        <TextField label="Work authorization" value={profile.workAuth} onChange={(workAuth) => setProfile({ ...profile, workAuth })} />
        <TextField label="Sponsorship" value={profile.sponsorship} onChange={(sponsorship) => setProfile({ ...profile, sponsorship })} />
        <TextField label="LinkedIn" value={profile.linkedin} onChange={(linkedin) => setProfile({ ...profile, linkedin })} />
        <TextField label="GitHub" value={profile.github} onChange={(github) => setProfile({ ...profile, github })} />
        <TextField label="Website" value={profile.website} onChange={(website) => setProfile({ ...profile, website })} />
        <TextField label="Target term" value={profile.term} onChange={(term) => setProfile({ ...profile, term })} />
      </div>
      <TextField
        label="Skills (comma separated)"
        value={profile.skills.join(", ")}
        onChange={(value) =>
          setProfile({
            ...profile,
            skills: value.split(",").map((item) => item.trim()).filter(Boolean),
          })
        }
      />
      <TextField
        label="Preferred locations (comma separated)"
        value={profile.preferredLocations.join(", ")}
        onChange={(value) =>
          setProfile({
            ...profile,
            preferredLocations: value.split(",").map((item) => item.trim()).filter(Boolean),
          })
        }
      />
      <label className="block">
        <span className="text-xs uppercase tracking-[0.16em] text-[var(--muted)]">Resume notes</span>
        <textarea
          value={profile.resumeText}
          onChange={(event) => setProfile({ ...profile, resumeText: event.target.value })}
          rows={8}
          className="mt-2 w-full rounded-xl border border-[var(--line)] px-3 py-2"
        />
      </label>
      <button
        type="submit"
        className="rounded-full bg-[var(--ink)] px-5 py-2.5 text-sm text-[var(--paper)]"
      >
        Save profile
      </button>
      {message ? <p className="text-sm text-[var(--leaf)]">{message}</p> : null}
    </form>
  );
}

function TextField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="block">
      <span className="text-xs uppercase tracking-[0.16em] text-[var(--muted)]">{label}</span>
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="mt-2 w-full rounded-xl border border-[var(--line)] px-3 py-2"
      />
    </label>
  );
}
