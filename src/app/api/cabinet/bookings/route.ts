import { NextResponse } from "next/server";
import { INITIAL_BOOKINGS } from "@/data/admin-mock-data";
import { requireRole } from "@/lib/auth";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  const auth = await requireRole(["BARBER", "ADMIN"]);
  if (auth.errorResponse) return auth.errorResponse;

  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status");

  if (!isDatabaseConfigured()) {
    const slug = auth.session.barberSlug ?? "artem-volkov";
    const list = INITIAL_BOOKINGS.filter(
      (b) => b.barberSlug === slug && (!status || status === "ALL" || b.status === status),
    );
    return NextResponse.json({ bookings: list });
  }

  if (!auth.session.barberId) {
    return NextResponse.json({ bookings: [] });
  }

  const bookings = await prisma.booking.findMany({
    where: {
      barberId: auth.session.barberId,
      ...(status && status !== "ALL"
        ? { status: status as "PENDING" | "CONFIRMED" | "COMPLETED" | "CANCELLED" | "NO_SHOW" }
        : {}),
    },
    orderBy: { startAt: "desc" },
    take: 100,
    include: {
      service: { select: { slug: true, name: true } },
      client: { select: { name: true, phone: true, telegramUsername: true } },
    },
  });

  return NextResponse.json({
    bookings: bookings.map((b) => ({
      id: b.id,
      code: b.code,
      barberSlug: auth.session.barberSlug ?? "",
      barberName: auth.session.name,
      serviceSlug: b.service.slug,
      serviceName: b.service.name,
      clientName: b.client.name,
      clientPhone: b.client.phone,
      clientTelegram: b.client.telegramUsername ?? undefined,
      date: b.startAt.toISOString().slice(0, 10),
      dateLabel: b.startAt.toLocaleDateString("ru-RU", {
        day: "numeric",
        month: "short",
      }),
      time: b.startAt.toISOString().slice(11, 16),
      endTime: b.endAt.toISOString().slice(11, 16),
      durationMin: b.durationMin,
      priceRub: b.priceRub,
      status: b.status,
      source: b.source,
      comment: b.comment ?? undefined,
    })),
  });
}
