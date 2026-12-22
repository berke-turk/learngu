import { connection } from "next/server";
import { errorResponse } from "@/lib/api-error";
import { getWeeklyTestState, startWeeklyTest } from "@/lib/weekly-test";

// Haftalık sınavın durumu ve geçmişi
export async function GET() {
  await connection();
  try {
    return Response.json(await getWeeklyTestState());
  } catch (err) {
    return errorResponse(err);
  }
}

// Yeni sınav başlat → sorular (cevapsız)
export async function POST() {
  try {
    return Response.json(await startWeeklyTest(), { status: 201 });
  } catch (err) {
    return errorResponse(err);
  }
}
