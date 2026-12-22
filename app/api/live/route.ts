import { connection } from "next/server";
import { errorResponse, userError } from "@/lib/api-error";
import { listLive, liveConfig, startLive } from "@/lib/live";

// Son canlı konuşmalar ve seçili motor: { items, config }
export async function GET() {
  await connection();
  try {
    const [items, config] = await Promise.all([listLive(), liveConfig()]);
    return Response.json({ items, config });
  } catch (err) {
    return errorResponse(err);
  }
}

// Yeni konuşma: { scenario }
export async function POST(request: Request) {
  try {
    const { scenario } = (await request.json()) as { scenario?: string };
    if (!scenario) return userError("notFound", 404);
    return Response.json(await startLive(scenario), { status: 201 });
  } catch (err) {
    return errorResponse(err);
  }
}
