import { NextResponse } from "next/server";
import { z } from "zod";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";
import { requireTelegramMiniAppAuth } from "@/lib/telegram-auth";

const reviewSchema = z.object({
  bookingId: z.string().min(1),
  rating: z.number().int().min(1).max(5),
  comment: z.string().max(1000).optional(),
});

export async function POST(request: Request) {
  const auth = requireTelegramMiniAppAuth(request);
  if (auth.errorResponse) return auth.errorResponse;

  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: "База данных не настроена" },
      { status: 503 },
    );
  }

  try {
    const body = await request.json();
    const parsed = reviewSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Оценка должна быть от 1 до 5" },
        { status: 400 },
      );
    }

    const tgUserId = String(auth.tgData.user.id);
    const booking = await prisma.booking.findUnique({
      where: { id: parsed.data.bookingId },
      include: { client: true, service: true },
    });

    if (!booking) {
      return NextResponse.json({ error: "Запись не найдена" }, { status: 404 });
    }
    if (
      booking.client.telegramUserId !== tgUserId &&
      booking.telegramChatId !== tgUserId
    ) {
      return NextResponse.json(
        { error: "Нет доступа к этой записи" },
        { status: 403 },
      );
    }

    const review = await prisma.review.upsert({
      where: { bookingId: booking.id },
      update: {
        rating: parsed.data.rating,
        comment: parsed.data.comment?.trim() || null,
      },
      create: {
        bookingId: booking.id,
        barberId: booking.barberId,
        clientId: booking.clientId,
        authorName: booking.client.name,
        serviceName: booking.service.name,
        rating: parsed.data.rating,
        comment: parsed.data.comment?.trim() || null,
        isPublished: true,
      },
    });

    return NextResponse.json({ review }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Не удалось сохранить отзыв" },
      { status: 500 },
    );
  }
}
