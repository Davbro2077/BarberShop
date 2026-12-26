import { NextResponse } from "next/server";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";
import { requireTelegramMiniAppAuth } from "@/lib/telegram-auth";

export async function GET(request: Request) {
  const auth = requireTelegramMiniAppAuth(request);
  if (auth.errorResponse) return auth.errorResponse;

  if (!isDatabaseConfigured()) {
    return NextResponse.json({ bookings: [] });
  }

  const tgUserId = String(auth.tgData.user.id);

  const bookings = await prisma.booking.findMany({
    where: {
      OR: [
        { telegramChatId: tgUserId },
        { client: { telegramUserId: tgUserId } },
      ],
    },
    orderBy: { startAt: "desc" },
    include: {
      barber: { select: { slug: true, name: true } },
      service: { select: { slug: true, name: true } },
      review: { select: { id: true, rating: true } },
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
      startAt: b.startAt.toISOString(),
      endAt: b.endAt.toISOString(),
      durationMin: b.durationMin,
      priceRub: b.priceRub,
      status: b.status,
      hasReview: Boolean(b.review),
    })),
  });
}
