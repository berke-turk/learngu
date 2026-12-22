import { connection } from "next/server";
import { errorResponse } from "@/lib/api-error";
import { getMistakeReview } from "@/lib/mistake-review";

// Tekrar zamanı gelen hatalar
export async function GET() {
  await connection();
  try {
    return Response.json(await getMistakeReview());
  } catch (err) {
    return errorResponse(err);
  }
}
