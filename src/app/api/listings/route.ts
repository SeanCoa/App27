import { getAiListings } from "@/lib/listings";
import { matchesTerm, rankListings } from "@/lib/match";
import { getProfile } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const query = (url.searchParams.get("q") ?? "").trim().toLowerCase();
  const location = (url.searchParams.get("location") ?? "").trim().toLowerCase();
  const term = url.searchParams.get("term") ?? "";
  const undergradOnly = url.searchParams.get("undergrad") !== "0";
  const minScore = Number(url.searchParams.get("minScore") ?? "0");
  const limit = Math.min(100, Math.max(1, Number(url.searchParams.get("limit") ?? "40")));
  const offset = Math.max(0, Number(url.searchParams.get("offset") ?? "0"));

  const [{ listings, fetchedAt, source }, profile] = await Promise.all([
    getAiListings(),
    getProfile(),
  ]);
  const activeTerm = term || profile.term;
  let ranked = rankListings(listings, profile).filter((listing) =>
    matchesTerm(listing, activeTerm),
  );
  if (undergradOnly) ranked = ranked.filter((listing) => listing.undergradFriendly);
  if (query) {
    ranked = ranked.filter((listing) =>
      `${listing.company} ${listing.title} ${listing.locations.join(" ")}`
        .toLowerCase()
        .includes(query),
    );
  }
  if (location) {
    ranked = ranked.filter((listing) =>
      listing.locations.join(" ").toLowerCase().includes(location),
    );
  }
  if (minScore > 0) ranked = ranked.filter((listing) => listing.score >= minScore);

  return Response.json(
    {
      fetchedAt,
      source,
      total: ranked.length,
      listings: ranked.slice(offset, offset + limit),
    },
    { headers: { "cache-control": "no-store" } },
  );
}

export async function POST() {
  const { listings, fetchedAt, source } = await getAiListings(true);
  return Response.json({ fetchedAt, source, total: listings.length });
}
