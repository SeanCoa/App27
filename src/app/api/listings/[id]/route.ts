import { getListingById } from "@/lib/listings";
import { scoreListing } from "@/lib/match";
import { getApplication, getProfile } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const listing = await getListingById(id);
  if (!listing) return Response.json({ error: "Listing not found" }, { status: 404 });
  const [profile, application] = await Promise.all([
    getProfile(),
    getApplication(id),
  ]);
  return Response.json({
    listing: { ...listing, ...scoreListing(listing, profile) },
    application,
  });
}
