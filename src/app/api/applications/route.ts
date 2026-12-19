import { getAiListings } from "@/lib/listings";
import { rankListings } from "@/lib/match";
import { getProfile, listApplications, upsertApplication } from "@/lib/store";
import { APPLICATION_STATUSES, type ApplicationStatus } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET() {
  const [applications, { listings }, profile] = await Promise.all([
    listApplications(),
    getAiListings(),
    getProfile(),
  ]);
  const ranked = new Map(rankListings(listings, profile).map((listing) => [listing.id, listing]));
  return Response.json({
    applications: applications.map((application) => ({
      ...application,
      listing: ranked.get(application.listingId),
    })),
  });
}

export async function POST(request: Request) {
  const body = (await request.json()) as {
    listingId?: string;
    status?: ApplicationStatus;
    notes?: string;
  };
  if (!body.listingId) {
    return Response.json({ error: "listingId is required" }, { status: 400 });
  }
  if (body.status && !APPLICATION_STATUSES.includes(body.status)) {
    return Response.json({ error: "Unknown status" }, { status: 400 });
  }
  const application = await upsertApplication({
    listingId: body.listingId,
    status: body.status,
    notes: body.notes,
  });
  return Response.json(application);
}
