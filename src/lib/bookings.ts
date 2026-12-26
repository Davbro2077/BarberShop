import crypto from "crypto";
import type { BookingSource } from "@prisma/client";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";
import {
  getAvailableSlotsForDate,
  zonedDateTimeToUtc,
} from "@/lib/slots";

export class SlotUnavailableError extends Error {
  constructor(message = "Выбранное время уже занято. Выберите другой слот.") {
    super(message);
    this.name = "SlotUnavailableError";
  }
}

export class BookingRuleError extends Error {
  status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.name = "BookingRuleError";
    this.status = status;
  }
}

export function normalizePhone(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 11 && digits.startsWith("8")) {
    return `+7${digits.slice(1)}`;
  }
  if (digits.length === 10) {
    return `+7${digits}`;
  }
  if (digits.startsWith("7") && digits.length === 11) {
    return `+${digits}`;
  }
  return `+${digits}`;
}

function generateBookingCode(): string {
  const num = crypto.randomInt(1000, 9999);
  return `NB-${num}`;
}

function generateLinkToken(): string {
  return crypto.randomBytes(12).toString("hex");
}

export interface CreateBookingInput {
  serviceSlug: string;
  barberSlug: string; // конкретный slug или "any"
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  clientName: string;
  clientPhone: string;
  comment?: string;
  source: BookingSource;
  telegramUserId?: string;
  telegramChatId?: string;
  telegramUsername?: string;
}

export async function createBookingTransactional(input: CreateBookingInput) {
  if (!isDatabaseConfigured()) {
    throw new BookingRuleError("База данных не настроена", 503);
  }

  const settings = await prisma.shopSettings.findUnique({
    where: { id: "default" },
  });
  const timezone = settings?.timezone ?? "Europe/Moscow";
  const botUsername =
    settings?.telegramBotUsername ??
    process.env.NEXT_PUBLIC_TELEGRAM_BOT_USERNAME ??
    "noir_blade_barber_bot";

  // Если выбран "any", определяем первого доступного мастера на выбранный слот
  let targetBarberSlug = input.barberSlug;
  if (targetBarberSlug === "any") {
    const slotData = await getAvailableSlotsForDate({
      serviceSlug: input.serviceSlug,
      barberSlug: "any",
      dateStr: input.date,
    });
    const matchedSlot = slotData.slots.find((s) => s.time === input.time);
    if (!matchedSlot || matchedSlot.availableBarberSlugs.length === 0) {
      throw new SlotUnavailableError();
    }
    targetBarberSlug = matchedSlot.availableBarberSlugs[0];
  }

  const [barber, service] = await Promise.all([
    prisma.barber.findUnique({ where: { slug: targetBarberSlug } }),
    prisma.service.findUnique({ where: { slug: input.serviceSlug } }),
  ]);

  if (!barber || !barber.isActive) {
    throw new BookingRuleError("Выбранный мастер не найден или неактивен", 404);
  }
  if (!service || !service.isActive) {
    throw new BookingRuleError("Выбранная услуга не найдена", 404);
  }

  const barberService = await prisma.barberService.findUnique({
    where: {
      barberId_serviceId: {
        barberId: barber.id,
        serviceId: service.id,
      },
    },
  });

  const durationMin = barberService?.customDurationMin ?? service.durationMin;
  const priceRub = barberService?.customPriceRub ?? service.priceRub;

  const startAt = zonedDateTimeToUtc(input.date, input.time, timezone);
  const endAt = new Date(startAt.getTime() + durationMin * 60000);
  const normalizedPhone = normalizePhone(input.clientPhone);

  const created = await prisma.$transaction(async (tx) => {
    // Блокируем строку мастера для защиты от race condition (double-booking)
    await tx.$executeRaw`SELECT id FROM "Barber" WHERE id = ${barber.id} FOR UPDATE`;

    const [overlappingBooking, overlappingBlock] = await Promise.all([
      tx.booking.findFirst({
        where: {
          barberId: barber.id,
          status: { in: ["PENDING", "CONFIRMED", "COMPLETED"] },
          startAt: { lt: endAt },
          endAt: { gt: startAt },
        },
      }),
      tx.timeBlock.findFirst({
        where: {
          barberId: barber.id,
          startAt: { lt: endAt },
          endAt: { gt: startAt },
        },
      }),
    ]);

    if (overlappingBooking || overlappingBlock) {
      throw new SlotUnavailableError();
    }

    // Поиск или создание клиента
    let client = input.telegramUserId
      ? await tx.client.findUnique({
          where: { telegramUserId: input.telegramUserId },
        })
      : null;

    if (!client) {
      client = await tx.client.upsert({
        where: { phone: normalizedPhone },
        update: {
          name: input.clientName.trim(),
          ...(input.telegramUserId
            ? {
                telegramUserId: input.telegramUserId,
                telegramChatId: input.telegramChatId ?? input.telegramUserId,
                telegramUsername: input.telegramUsername ?? null,
              }
            : {}),
        },
        create: {
          name: input.clientName.trim(),
          phone: normalizedPhone,
          telegramUserId: input.telegramUserId ?? null,
          telegramChatId: input.telegramChatId ?? input.telegramUserId ?? null,
          telegramUsername: input.telegramUsername ?? null,
        },
      });
    } else {
      client = await tx.client.update({
        where: { id: client.id },
        data: {
          name: input.clientName.trim(),
          telegramChatId: input.telegramChatId ?? client.telegramChatId,
          telegramUsername: input.telegramUsername ?? client.telegramUsername,
        },
      });
    }

    const token = generateLinkToken();
    const booking = await tx.booking.create({
      data: {
        code: generateBookingCode(),
        clientId: client.id,
        barberId: barber.id,
        serviceId: service.id,
        startAt,
        endAt,
        priceRub,
        durationMin,
        status: input.source === "TELEGRAM" ? "CONFIRMED" : "PENDING",
        source: input.source,
        comment: input.comment?.trim() || null,
        telegramLinkToken: token,
        telegramChatId: client.telegramChatId,
      },
      include: {
        barber: { select: { id: true, slug: true, name: true, telegramChatId: true } },
        service: { select: { id: true, slug: true, name: true } },
        client: { select: { id: true, name: true, phone: true, telegramChatId: true } },
      },
    });

    return booking;
  });

  return {
    booking: created,
    telegramDeepLink: `https://t.me/${botUsername}?start=booking_${created.telegramLinkToken}`,
  };
}

export async function rescheduleBookingTransactional(params: {
  bookingId: string;
  newDate: string;
  newTime: string;
  ownerTelegramUserId?: string;
}) {
  const settings = await prisma.shopSettings.findUnique({
    where: { id: "default" },
  });
  const timezone = settings?.timezone ?? "Europe/Moscow";
  const minCancelLeadMin = settings?.minCancelLeadMin ?? 120;

  return prisma.$transaction(async (tx) => {
    const existing = await tx.booking.findUnique({
      where: { id: params.bookingId },
      include: {
        client: true,
        barber: true,
        service: true,
      },
    });

    if (!existing) {
      throw new BookingRuleError("Запись не найдена", 404);
    }
    if (
      params.ownerTelegramUserId &&
      existing.client.telegramUserId !== params.ownerTelegramUserId &&
      existing.telegramChatId !== params.ownerTelegramUserId
    ) {
      throw new BookingRuleError("Нет доступа к этой записи", 403);
    }
    if (existing.status !== "PENDING" && existing.status !== "CONFIRMED") {
      throw new BookingRuleError("Эту запись уже нельзя перенести", 400);
    }

    const msBeforeStart = existing.startAt.getTime() - Date.now();
    if (params.ownerTelegramUserId && msBeforeStart < minCancelLeadMin * 60000) {
      throw new BookingRuleError(
        `Перенос возможен не позднее чем за ${minCancelLeadMin} мин до визита`,
        400,
      );
    }

    await tx.$executeRaw`SELECT id FROM "Barber" WHERE id = ${existing.barberId} FOR UPDATE`;

    const newStartAt = zonedDateTimeToUtc(
      params.newDate,
      params.newTime,
      timezone,
    );
    const newEndAt = new Date(
      newStartAt.getTime() + existing.durationMin * 60000,
    );

    const [overlapBooking, overlapBlock] = await Promise.all([
      tx.booking.findFirst({
        where: {
          barberId: existing.barberId,
          id: { not: existing.id },
          status: { in: ["PENDING", "CONFIRMED", "COMPLETED"] },
          startAt: { lt: newEndAt },
          endAt: { gt: newStartAt },
        },
      }),
      tx.timeBlock.findFirst({
        where: {
          barberId: existing.barberId,
          startAt: { lt: newEndAt },
          endAt: { gt: newStartAt },
        },
      }),
    ]);

    if (overlapBooking || overlapBlock) {
      throw new SlotUnavailableError();
    }

    // Сбрасываем старые напоминания 24ч и 1ч, чтобы они отправились к новой дате
    await tx.notificationLog.deleteMany({
      where: {
        bookingId: existing.id,
        type: { in: ["REMINDER_24H", "REMINDER_1H"] },
      },
    });

    const updated = await tx.booking.update({
      where: { id: existing.id },
      data: {
        startAt: newStartAt,
        endAt: newEndAt,
        status: "CONFIRMED",
      },
      include: {
        barber: { select: { id: true, slug: true, name: true, telegramChatId: true } },
        service: { select: { id: true, slug: true, name: true } },
        client: { select: { id: true, name: true, phone: true, telegramChatId: true } },
      },
    });

    return { previousStartAt: existing.startAt, booking: updated };
  });
}

export async function cancelBookingTransactional(params: {
  bookingId: string;
  reason?: string;
  ownerTelegramUserId?: string;
}) {
  const existing = await prisma.booking.findUnique({
    where: { id: params.bookingId },
    include: { client: true },
  });

  if (!existing) {
    throw new BookingRuleError("Запись не найдена", 404);
  }
  if (
    params.ownerTelegramUserId &&
    existing.client.telegramUserId !== params.ownerTelegramUserId &&
    existing.telegramChatId !== params.ownerTelegramUserId
  ) {
    throw new BookingRuleError("Нет доступа к этой записи", 403);
  }
  if (existing.status === "CANCELLED" || existing.status === "COMPLETED") {
    throw new BookingRuleError("Запись уже завершена или отменена", 400);
  }

  return prisma.booking.update({
    where: { id: existing.id },
    data: {
      status: "CANCELLED",
      cancelledAt: new Date(),
      cancelReason: params.reason ?? null,
    },
    include: {
      barber: { select: { id: true, slug: true, name: true, telegramChatId: true } },
      service: { select: { id: true, slug: true, name: true } },
      client: { select: { id: true, name: true, phone: true, telegramChatId: true } },
    },
  });
}
