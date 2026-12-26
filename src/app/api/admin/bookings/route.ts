import { NextResponse } from "next/server";
import { z } from "zod";
import { INITIAL_BOOKINGS } from "@/data/admin-mock-data";
import { requireRole } from "@/lib/auth";
import {
  BookingRuleError,
  SlotUnavailableError,
  createBookingTransactional,
} from "@/lib/bookings";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";

const adminCreateBookingSchema = z.object({
  barberSlug: z.string().min(1),
  serviceSlug: z.string().min(1),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  time: z.string().regex(/^\d{2}:\d{2}$/),
  clientName: z.string().min(2),
  clientPhone: z.string().min(10),
  comment: z.string().max(500).optional(),
});

export async function GET(request: Request) {
  const auth = await requireRole(["ADMIN"]);
  if (auth.errorResponse) return auth.errorResponse;

  const { searchParams } = new URL(request.url);
  const barberSlug = searchParams.get("barber");
  const status = searchParams.get("status");

  if (!isDatabaseConfigured()) {
    const list = INITIAL_BOOKINGS.filter((b) => {
      if (barberSlug && barberSlug !== "all" && b.barberSlug !== barberSlug) {
        return false;
      }
      if (status && status !== "ALL" && b.status !== status) return false;
      return true;
    });
    return NextResponse.json({ bookings: list });
  }

  const bookings = await prisma.booking.findMany({
    where: {
      ...(barberSlug && barberSlug !== "all"
        ? { barber: { slug: barberSlug } }
        : {}),
      ...(status && status !== "ALL"
        ? { status: status as "PENDING" | "CONFIRMED" | "COMPLETED" | "CANCELLED" | "NO_SHOW" }
        : {}),
    },
    orderBy: { startAt: "desc" },
    take: 200,
    include: {
      barber: { select: { slug: true, name: true } },
      service: { select: { slug: true, name: true } },
      client: { select: { name: true, phone: true, telegramUsername: true } },
    },
  });

  return NextResponse.json({
    bookings: bookings.map((b) => ({
      id: b.id,
      code: b.code,
      barberSlug: b.barber.slug,
      barberName: b.barber.name,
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

export async function POST(request: Request) {
  const auth = await requireRole(["ADMIN"]);
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = await request.json();
    const parsed = adminCreateBookingSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Некорректные данные" },
        { status: 400 },
      );
    }

    if (!isDatabaseConfigured()) {
      return NextResponse.json(
        { booking: { id: `demo-${Date.now()}`, ...parsed.data } },
        { status: 201 },
      );
    }

    const result = await createBookingTransactional({
      ...parsed.data,
      source: "ADMIN",
    });

    return NextResponse.json({ booking: result.booking }, { status: 201 });
  } catch (err) {
    if (err instanceof SlotUnavailableError) {
      return NextResponse.json({ error: err.message }, { status: 409 });
    }
    if (err instanceof BookingRuleError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json(
      { error: "Не удалось создать запись" },
      { status: 500 },
    );
  }
}
