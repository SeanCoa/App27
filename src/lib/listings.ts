import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import type { Listing } from "./types";

const LISTINGS_URL =
  "https://raw.githubusercontent.com/SimplifyJobs/Summer2027-Internships/dev/.github/scripts/listings.json";
const CACHE_PATH = path.join(process.cwd(), ".cache", "listings.json");
const CACHE_TTL_MS = 6 * 60 * 60 * 1000;
const AI_CATEGORIES = new Set([
  "AI/ML/Data",
  "Data Science, AI & Machine Learning",
]);

type RawListing = {
  id?: string;
  company_name?: string;
  title?: string;
  category?: string;
  locations?: string[];
  terms?: string[];
  degrees?: string[];
  url?: string;
  company_url?: string;
  date_posted?: number;
  date_updated?: number;
  sponsorship?: string;
  active?: boolean;
  is_visible?: boolean;
};

type CacheFile = {
  fetchedAt: number;
  listings: Listing[];
};

const memory = globalThis as unknown as {
  listingCache?: CacheFile;
};

export async function getAiListings(force = false): Promise<{
  listings: Listing[];
  fetchedAt: number;
  source: string;
}> {
  if (!force && memory.listingCache && Date.now() - memory.listingCache.fetchedAt < CACHE_TTL_MS) {
    return { ...memory.listingCache, source: LISTINGS_URL };
  }

  if (!force) {
    const disk = await readCache();
    if (disk && Date.now() - disk.fetchedAt < CACHE_TTL_MS) {
      memory.listingCache = disk;
      return { ...disk, source: LISTINGS_URL };
    }
  }

  const listings = await fetchAiListings();
  const cache: CacheFile = { fetchedAt: Date.now(), listings };
  memory.listingCache = cache;
  await writeCache(cache);
  return { ...cache, source: LISTINGS_URL };
}

export async function getListingById(id: string): Promise<Listing | null> {
  const { listings } = await getAiListings();
  return listings.find((listing) => listing.id === id) ?? null;
}

async function fetchAiListings(): Promise<Listing[]> {
  const response = await fetch(LISTINGS_URL, {
    headers: { accept: "application/json" },
    cache: "no-store",
  });
  if (!response.ok) {
    throw new Error(`Could not download internship listings (${response.status})`);
  }
  const raw = (await response.json()) as RawListing[];
  return raw
    .filter((item) => item.active && item.is_visible && AI_CATEGORIES.has(item.category ?? ""))
    .map(normalizeListing)
    .filter((item): item is Listing => item !== null)
    .sort((a, b) => b.postedAt - a.postedAt);
}

function normalizeListing(item: RawListing): Listing | null {
  const id = item.id?.trim();
  const company = item.company_name?.trim();
  const title = item.title?.trim();
  const url = item.url?.trim();
  if (!id || !company || !title || !url) return null;
  return {
    id,
    company,
    title,
    category: item.category ?? "AI/ML/Data",
    locations: (item.locations ?? []).map((loc) => loc.trim()).filter(Boolean),
    terms: (item.terms ?? []).map((term) => term.trim()).filter(Boolean),
    degrees: (item.degrees ?? []).map((degree) => degree.trim()).filter(Boolean),
    url,
    companyUrl: item.company_url?.trim() ?? "",
    postedAt: Number(item.date_posted ?? 0),
    updatedAt: Number(item.date_updated ?? 0),
    sponsorship: item.sponsorship?.trim() ?? "",
  };
}

async function readCache(): Promise<CacheFile | null> {
  try {
    const text = await readFile(CACHE_PATH, "utf8");
    const parsed = JSON.parse(text) as CacheFile;
    if (!Array.isArray(parsed.listings) || typeof parsed.fetchedAt !== "number") {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

async function writeCache(cache: CacheFile): Promise<void> {
  await mkdir(path.dirname(CACHE_PATH), { recursive: true });
  await writeFile(CACHE_PATH, JSON.stringify(cache), "utf8");
}
