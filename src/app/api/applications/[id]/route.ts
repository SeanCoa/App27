import { getApplication, upsertApplication } from "@/lib/store";
import { APPLICATION_STATUSES, type ApplicationStatus, type Packet } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const application = await getApplication(id);
  if (!application) return Response.json({ error: "Not found" }, { status: 404 });
  return Response.json(application);
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const body = (await request.json()) as {
    status?: ApplicationStatus;
    notes?: string;
    packet?: Packet | null;
  };
  if (body.status && !APPLICATION_STATUSES.includes(body.status)) {
    return Response.json({ error: "Unknown status" }, { status: 400 });
  }
  const application = await upsertApplication({
    listingId: id,
    status: body.status,
    notes: body.notes,
    packet: body.packet,
  });
  return Response.json(application);
}
