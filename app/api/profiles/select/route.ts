import { errorResponse } from "@/lib/api-error";
import { selectProfile } from "@/lib/profile";

// Bu tarayıcıda profil değiştir: { id }
export async function POST(request: Request) {
  try {
    const { id } = (await request.json()) as { id?: unknown };
    await selectProfile(Number(id));
    return Response.json({ ok: true });
  } catch (err) {
    return errorResponse(err);
  }
}
