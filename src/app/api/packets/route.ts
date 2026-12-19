import { getListingById } from "@/lib/listings";
import { buildPacket, clipboardFromPacket } from "@/lib/packet";
import { getProfile, upsertApplication } from "@/lib/store";
import type { Packet } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const body = (await request.json()) as { listingId?: string; packet?: Packet };
  if (!body.listingId) {
    return Response.json({ error: "listingId is required" }, { status: 400 });
  }
  const listing = await getListingById(body.listingId);
  if (!listing) return Response.json({ error: "Listing not found" }, { status: 404 });
  const profile = await getProfile();
  const drafted = body.packet ?? buildPacket(listing, profile);
  const packet = {
    ...drafted,
    listingId: listing.id,
    clipboardText: clipboardFromPacket(listing, drafted),
  };
  const application = await upsertApplication({
    listingId: listing.id,
    status: "drafted",
    packet,
  });
  return Response.json({ packet, application });
}
