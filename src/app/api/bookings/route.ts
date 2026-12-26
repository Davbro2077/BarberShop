import { NextResponse } from "next/server";
import { z } from "zod";
import { BARBERS, SERVICES, SHOP_INFO, getEffectiveServiceForBarber } from "@/data/mock-data";
import {
  BookingRuleError,
  SlotUnavailableError,
  createBookingTransactional,
} from "@/lib/bookings";
import { generateBookingToken } from "@/lib/format";
import { sendBookingCreatedNotifications } from "@/lib/notifications";
import { isDatabaseConfigured } from "@/lib/prisma";
import { validateTelegramInitData } from "@/lib/telegram-auth";

const createBookingSchema = z.object({
  serviceSlug: z.string().min(1),
  barberSlug: z.string().min(1),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Некорректная дата"),
  time: z.string().regex(/^\d{2}:\d{2}$/, "Некорректное время"),
  clientName: z.string().min(2, "Укажите имя (минимум 2 символа)").max(100),
  clientPhone: z.string().min(10, "Введите корректный номер телефона").max(30),
  comment: z.string().max(500).optional(),
  source: z.enum(["SITE", "TELEGRAM"]).optional(),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = createBookingSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Некорректные данные" },
        { status: 400 },
      );
    }

    const data = parsed.data;
    const rawInitData = request.headers.get("x-telegram-init-data") ?? "";
    const botToken = process.env.TELEGRAM_BOT_TOKEN ?? "";
    const tgValidated =
      rawInitData && botToken
        ? validateTelegramInitData(rawInitData, botToken)
        : null;

    // Демо-ответ, если Neon PostgreSQL ещё не подключён
    if (!isDatabaseConfigured()) {
      const srv = SERVICES.find((s) => s.slug === data.serviceSlug);
      const brb =
        data.barberSlug === "any"
          ? BARBERS[0]
          : BARBERS.find((b) => b.slug === data.barberSlug);
      if (!srv || !brb) {
        return NextResponse.json(
          { error: "Услуга или мастер не найдены" },
          { status: 404 },
        );
      }
      const eff = getEffectiveServiceForBarber(srv, brb);
      const token = generateBookingToken();
      const code = `NB-${Math.floor(1000 + Math.random() * 9000)}`;
      return NextResponse.json(
        {
          booking: {
            id: `demo-${Date.now()}`,
            code,
            barberName: brb.name,
            serviceName: srv.name,
            priceRub: eff.priceRub,
            durationMin: eff.durationMin,
            date: data.date,
            time: data.time,
            clientName: data.clientName.trim(),
            clientPhone: data.clientPhone.trim(),
          },
          telegramDeepLink: `https://t.me/${SHOP_INFO.telegramBotUsername}?start=booking_${token}`,
        },
        { status: 201 },
      );
    }

    const result = await createBookingTransactional({
      serviceSlug: data.serviceSlug,
      barberSlug: data.barberSlug,
      date: data.date,
      time: data.time,
      clientName: data.clientName,
      clientPhone: data.clientPhone,
      comment: data.comment,
      source: tgValidated ? "TELEGRAM" : data.source ?? "SITE",
      telegramUserId: tgValidated ? String(tgValidated.user.id) : undefined,
      telegramChatId: tgValidated ? String(tgValidated.user.id) : undefined,
      telegramUsername: tgValidated?.user.username,
    });

    await sendBookingCreatedNotifications(result.booking.id);

    return NextResponse.json(
      {
        booking: {
          id: result.booking.id,
          code: result.booking.code,
          barberName: result.booking.barber.name,
          serviceName: result.booking.service.name,
          priceRub: result.booking.priceRub,
          durationMin: result.booking.durationMin,
          date: data.date,
          time: data.time,
          clientName: result.booking.client.name,
          clientPhone: result.booking.client.phone,
        },
        telegramDeepLink: result.telegramDeepLink,
      },
      { status: 201 },
    );
  } catch (err) {
    if (err instanceof SlotUnavailableError) {
      return NextResponse.json({ error: err.message }, { status: 409 });
    }
    if (err instanceof BookingRuleError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json(
      { error: "Ошибка при создании записи" },
      { status: 500 },
    );
  }
}
