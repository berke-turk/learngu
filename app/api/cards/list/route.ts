import { connection } from "next/server";
import { errorResponse } from "@/lib/api-error";
import { listCards } from "@/lib/cards";

// Bütün kartlar ("Kelimelerim" listesi)
export async function GET() {
  await connection();
  try {
    return Response.json(await listCards());
  } catch (err) {
    return errorResponse(err);
  }
}
