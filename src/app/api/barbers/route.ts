import { NextResponse } from "next/server";
import { getActiveBarbersFromDb } from "@/lib/shop-data";

export async function GET() {
  const barbers = await getActiveBarbersFromDb();
  return NextResponse.json({ barbers });
}
