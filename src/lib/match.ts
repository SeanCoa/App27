import type { Listing, MatchResult, Profile, RankedListing } from "./types";

const ROLE_KEYWORDS = [
  "machine learning",
  "ml ",
  " ai",
  "ai ",
  "artificial intelligence",
  "data scien",
  "data engineer",
  "research",
  "nlp",
  "llm",
  "deep learning",
  "computer vision",
  "applied scien",
];

export function isUndergradFriendly(listing: Listing): boolean {
  const degrees = listing.degrees.map((degree) => degree.toLowerCase());
  const title = listing.title.toLowerCase();
  if (title.includes("phd") && !title.includes("bachelor")) return false;
  if (degrees.length === 0) return true;
  return degrees.some(
    (degree) => degree.includes("bachelor") || degree.includes("associate"),
  );
}

export function matchesTerm(listing: Listing, term: string): boolean {
  if (!term || term === "Any") return true;
  if (listing.terms.length === 0) return true;
  return listing.terms.some((item) => item === term);
}

export function scoreListing(listing: Listing, profile: Profile): MatchResult {
  const reasons: string[] = [];
  let score = 22;
  const haystack = `${listing.title} ${listing.company} ${listing.locations.join(" ")}`.toLowerCase();
  const undergradFriendly = isUndergradFriendly(listing);

  if (undergradFriendly) {
    score += 12;
    reasons.push("Open to bachelor's students");
  } else {
    score -= 25;
    reasons.push("Degree requirement looks graduate-only");
  }

  if (matchesTerm(listing, profile.term)) {
    score += 10;
    reasons.push(`Listed for ${profile.term}`);
  }

  const keywordHits = ROLE_KEYWORDS.filter((keyword) => haystack.includes(keyword.trim()) || haystack.includes(keyword));
  if (keywordHits.length > 0) {
    score += Math.min(18, keywordHits.length * 6);
    reasons.push("Title matches AI / ML / data work");
  }

  const skillHits = profile.skills.filter((skill) => mentionsTerm(haystack, skill));
  if (skillHits.length > 0) {
    score += Math.min(12, skillHits.length * 4);
    reasons.push(`Mentions ${skillHits.slice(0, 3).join(", ")}`);
  }

  const interestHits = profile.interests.filter((interest) =>
    mentionsTerm(haystack, interest),
  );
  if (interestHits.length > 0) {
    score += Math.min(10, interestHits.length * 4);
    reasons.push(`Aligns with ${interestHits.slice(0, 2).join(" and ")}`);
  }

  const locationScore = scoreLocation(listing.locations, profile);
  score += locationScore.points;
  if (locationScore.reason) reasons.push(locationScore.reason);

  const ageDays = listing.postedAt
    ? (Date.now() / 1000 - listing.postedAt) / 86400
    : 999;
  if (ageDays <= 7) {
    score += 8;
    reasons.push("Posted in the last week");
  } else if (ageDays <= 21) {
    score += 4;
    reasons.push("Posted in the last three weeks");
  }

  return {
    score: Math.max(0, Math.min(100, Math.round(score))),
    reasons: reasons.slice(0, 6),
    undergradFriendly,
  };
}

export function rankListings(listings: Listing[], profile: Profile): RankedListing[] {
  return listings
    .map((listing) => ({ ...listing, ...scoreListing(listing, profile) }))
    .sort((a, b) => b.score - a.score || b.postedAt - a.postedAt);
}

function mentionsTerm(haystack: string, term: string): boolean {
  const needle = term.trim().toLowerCase();
  if (needle.length < 2) return false;
  const escaped = needle.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(?:^|[^a-z0-9])${escaped}(?:$|[^a-z0-9])`).test(haystack);
}

function scoreLocation(
  locations: string[],
  profile: Profile,
): { points: number; reason: string | null } {
  const joined = locations.join(" | ").toLowerCase();
  if (locations.length === 0) return { points: 0, reason: null };
  if (joined.includes("remote")) {
    return { points: 14, reason: "Remote-friendly location" };
  }
  if (joined.includes("chicago") || joined.includes(", il") || joined.includes("illinois")) {
    return { points: 16, reason: "Chicago / Illinois role" };
  }
  const preferred = profile.preferredLocations.map((item) => item.toLowerCase());
  if (preferred.some((item) => item && joined.includes(item))) {
    return { points: 16, reason: "Near a preferred location" };
  }
  if (joined.includes("south bend") || joined.includes(", in")) {
    return { points: 10, reason: "Near Notre Dame" };
  }
  if (joined.includes("united states") || /,\s*[a-z]{2}$/i.test(locations[0] ?? "")) {
    return { points: 4, reason: null };
  }
  return { points: -4, reason: "Outside preferred locations" };
}
