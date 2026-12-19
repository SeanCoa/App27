import { getProfile, saveProfile } from "@/lib/store";
import { normalizeProfile } from "@/lib/profile";

export const dynamic = "force-dynamic";

export async function GET() {
  const profile = await getProfile();
  return Response.json(profile, { headers: { "cache-control": "no-store" } });
}

export async function PUT(request: Request) {
  const body = (await request.json()) as Record<string, unknown>;
  const profile = await saveProfile(normalizeProfile(body));
  return Response.json(profile);
}
