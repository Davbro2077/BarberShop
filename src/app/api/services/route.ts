import { NextResponse } from "next/server";
import { getCategoriesAndServicesFromDb } from "@/lib/shop-data";

export async function GET() {
  const data = await getCategoriesAndServicesFromDb();
  return NextResponse.json(data);
}
