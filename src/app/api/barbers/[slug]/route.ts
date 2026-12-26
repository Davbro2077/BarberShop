import { NextResponse } from "next/server";
import {
  getBarberDetailFromDb,
  getCategoriesAndServicesFromDb,
} from "@/lib/shop-data";

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> },
) {
  const { slug } = await context.params;
  const detail = await getBarberDetailFromDb(slug);
  if (!detail) {
    return NextResponse.json({ error: "Мастер не найден" }, { status: 404 });
  }
  const { services } = await getCategoriesAndServicesFromDb();
  return NextResponse.json({ ...detail, services });
}
