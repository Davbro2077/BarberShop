import { NextResponse } from "next/server";
import { getAvailableSlotsForDate } from "@/lib/slots";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const serviceSlug = searchParams.get("service") ?? "mens-haircut";
  const barberSlug = searchParams.get("barber") ?? "any";
  const dateStr = searchParams.get("date");

  if (!dateStr || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    return NextResponse.json(
      { error: "Параметр date обязателен (формат YYYY-MM-DD)" },
      { status: 400 },
    );
  }

  try {
    const data = await getAvailableSlotsForDate({
      serviceSlug,
      barberSlug,
      dateStr,
    });
    return NextResponse.json(data);
  } catch {
    return NextResponse.json(
      { error: "Не удалось рассчитать свободные слоты" },
      { status: 500 },
    );
  }
}
