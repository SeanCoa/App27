import { sql } from "./db";
import { DEFAULT_PROFILE, normalizeProfile } from "./profile";
import type { Application, ApplicationStatus, Packet, Profile } from "./types";
import { APPLICATION_STATUSES } from "./types";

type ProfileRow = { data: Profile };
type ApplicationRow = {
  listing_id: string;
  status: ApplicationStatus;
  packet: Packet | null;
  notes: string;
  created_at: string | Date;
  updated_at: string | Date;
};

export async function getProfile(): Promise<Profile> {
  const rows = await sql<ProfileRow>("select data from profile where id = 1");
  if (rows[0]?.data) return normalizeProfile(rows[0].data);
  await sql(
    "insert into profile (id, data) values (1, $1::jsonb) on conflict (id) do nothing",
    [JSON.stringify(DEFAULT_PROFILE)],
  );
  return DEFAULT_PROFILE;
}

export async function saveProfile(profile: Profile): Promise<Profile> {
  const normalized = normalizeProfile(profile);
  await sql(
    `insert into profile (id, data, updated_at)
     values (1, $1::jsonb, now())
     on conflict (id) do update set data = excluded.data, updated_at = now()`,
    [JSON.stringify(normalized)],
  );
  return normalized;
}

export async function listApplications(): Promise<Application[]> {
  const rows = await sql<ApplicationRow>(
    "select listing_id, status, packet, notes, created_at, updated_at from applications order by updated_at desc",
  );
  return rows.map(toApplication);
}

export async function getApplication(listingId: string): Promise<Application | null> {
  const rows = await sql<ApplicationRow>(
    "select listing_id, status, packet, notes, created_at, updated_at from applications where listing_id = $1",
    [listingId],
  );
  return rows[0] ? toApplication(rows[0]) : null;
}

export async function upsertApplication(input: {
  listingId: string;
  status?: ApplicationStatus;
  packet?: Packet | null;
  notes?: string;
}): Promise<Application> {
  const current = await getApplication(input.listingId);
  const status = input.status ?? current?.status ?? "saved";
  if (!APPLICATION_STATUSES.includes(status)) {
    throw new Error("Unknown application status");
  }
  const packet = input.packet === undefined ? (current?.packet ?? null) : input.packet;
  const notes = input.notes ?? current?.notes ?? "";
  await sql(
    `insert into applications (listing_id, status, packet, notes, updated_at)
     values ($1, $2, $3::jsonb, $4, now())
     on conflict (listing_id) do update
       set status = excluded.status,
           packet = excluded.packet,
           notes = excluded.notes,
           updated_at = now()`,
    [input.listingId, status, packet ? JSON.stringify(packet) : null, notes],
  );
  const saved = await getApplication(input.listingId);
  if (!saved) throw new Error("Failed to save application");
  return saved;
}

function toApplication(row: ApplicationRow): Application {
  return {
    listingId: row.listing_id,
    status: row.status,
    packet: row.packet,
    notes: row.notes,
    createdAt: toIso(row.created_at),
    updatedAt: toIso(row.updated_at),
  };
}

function toIso(value: string | Date): string {
  return value instanceof Date ? value.toISOString() : new Date(value).toISOString();
}
