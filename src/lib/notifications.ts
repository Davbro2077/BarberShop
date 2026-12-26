import type { NotificationType } from "@prisma/client";
import { Api, InlineKeyboard } from "grammy";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";

function getTelegramApi(): Api | null {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) return null;
  return new Api(token);
}

function getAppUrl(): string {
  return (
    process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "") ||
    "https://barbershop.vercel.app"
  );
}

function formatDateTimeRu(date: Date, timeZone = "Europe/Moscow"): string {
  return new Intl.DateTimeFormat("ru-RU", {
    timeZone,
    day: "numeric",
    month: "long",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

/**
 * Идемпотентная отправка сообщения с защитой от дублей через уникальный ключ NotificationLog(bookingId, type).
 */
async function sendIdempotentMessage(params: {
  bookingId: string;
  type: NotificationType;
  chatId: string | null | undefined;
  text: string;
  replyMarkup?: InlineKeyboard;
  allowRepeat?: boolean;
}): Promise<boolean> {
  const { bookingId, type, chatId, text, replyMarkup, allowRepeat } = params;
  if (!chatId || !isDatabaseConfigured()) return false;

  const api = getTelegramApi();
  if (!api) return false;

  if (!allowRepeat) {
    try {
      await prisma.notificationLog.create({
        data: {
          bookingId,
          type,
          channel: "TELEGRAM",
          status: "SENT",
        },
      });
    } catch (err: unknown) {
      // P2002 = unique constraint violation (bookingId, type) -> уже отправлено
      const code = (err as { code?: string })?.code;
      if (code === "P2002") {
        return false;
      }
      return false;
    }
  } else {
    await prisma.notificationLog.upsert({
      where: { bookingId_type: { bookingId, type } },
      update: { sentAt: new Date(), status: "SENT", errorMessage: null },
      create: { bookingId, type, channel: "TELEGRAM", status: "SENT" },
    });
  }

  try {
    await api.sendMessage(chatId, text, {
      parse_mode: "HTML",
      reply_markup: replyMarkup,
    });
    return true;
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown Telegram error";
    await prisma.notificationLog
      .update({
        where: { bookingId_type: { bookingId, type } },
        data: { status: "FAILED", errorMessage: message.slice(0, 500) },
      })
      .catch(() => {});
    return false;
  }
}

async function loadBookingWithRelations(bookingId: string) {
  const [booking, settings] = await Promise.all([
    prisma.booking.findUnique({
      where: { id: bookingId },
      include: {
        barber: true,
        service: true,
        client: true,
      },
    }),
    prisma.shopSettings.findUnique({ where: { id: "default" } }),
  ]);
  return { booking, settings };
}

export async function sendBookingCreatedNotifications(bookingId: string) {
  if (!isDatabaseConfigured()) return;
  const { booking, settings } = await loadBookingWithRelations(bookingId);
  if (!booking) return;

  const tz = settings?.timezone ?? "Europe/Moscow";
  const when = formatDateTimeRu(booking.startAt, tz);
  const clientChatId = booking.telegramChatId ?? booking.client.telegramChatId;

  if (clientChatId) {
    await sendIdempotentMessage({
      bookingId: booking.id,
      type: "BOOKING_CREATED_CLIENT",
      chatId: clientChatId,
      text: [
        `✂️ <b>Запись подтверждена (${booking.code})</b>`,
        ``,
        `📅 <b>Когда:</b> ${when}`,
        `💈 <b>Мастер:</b> ${booking.barber.name}`,
        `🔹 <b>Услуга:</b> ${booking.service.name} (${booking.priceRub} ₽)`,
        settings?.address ? `📍 <b>Адрес:</b> ${settings.address}` : "",
      ]
        .filter(Boolean)
        .join("\n"),
    });
  }

  if (booking.barber.telegramChatId) {
    await sendIdempotentMessage({
      bookingId: booking.id,
      type: "BARBER_NEW_BOOKING",
      chatId: booking.barber.telegramChatId,
      text: [
        `🆕 <b>Новая запись (${booking.code})</b>`,
        `📅 ${when}`,
        `👤 Клиент: ${booking.client.name} (${booking.client.phone})`,
        `🔹 Услуга: ${booking.service.name} (${booking.priceRub} ₽)`,
        booking.comment ? `💬 Комментарий: ${booking.comment}` : "",
      ]
        .filter(Boolean)
        .join("\n"),
    });
  }
}

export async function sendBookingRescheduledNotifications(
  bookingId: string,
  previousStartAt: Date,
) {
  if (!isDatabaseConfigured()) return;
  const { booking, settings } = await loadBookingWithRelations(bookingId);
  if (!booking) return;

  const tz = settings?.timezone ?? "Europe/Moscow";
  const oldWhen = formatDateTimeRu(previousStartAt, tz);
  const newWhen = formatDateTimeRu(booking.startAt, tz);
  const clientChatId = booking.telegramChatId ?? booking.client.telegramChatId;

  if (clientChatId) {
    await sendIdempotentMessage({
      bookingId: booking.id,
      type: "BOOKING_RESCHEDULED_CLIENT",
      chatId: clientChatId,
      allowRepeat: true,
      text: [
        `🔄 <b>Запись перенесена (${booking.code})</b>`,
        `Было: ${oldWhen}`,
        `Стало: <b>${newWhen}</b>`,
        `💈 Мастер: ${booking.barber.name}`,
        `🔹 Услуга: ${booking.service.name}`,
      ].join("\n"),
    });
  }

  if (booking.barber.telegramChatId) {
    await sendIdempotentMessage({
      bookingId: booking.id,
      type: "BARBER_RESCHEDULED",
      chatId: booking.barber.telegramChatId,
      allowRepeat: true,
      text: [
        `🔄 <b>Перенос записи (${booking.code})</b>`,
        `👤 ${booking.client.name} (${booking.client.phone})`,
        `Было: ${oldWhen}`,
        `Стало: <b>${newWhen}</b>`,
      ].join("\n"),
    });
  }
}

export async function sendBookingCancelledNotifications(bookingId: string) {
  if (!isDatabaseConfigured()) return;
  const { booking, settings } = await loadBookingWithRelations(bookingId);
  if (!booking) return;

  const tz = settings?.timezone ?? "Europe/Moscow";
  const when = formatDateTimeRu(booking.startAt, tz);
  const clientChatId = booking.telegramChatId ?? booking.client.telegramChatId;

  if (clientChatId) {
    await sendIdempotentMessage({
      bookingId: booking.id,
      type: "BOOKING_CANCELLED_CLIENT",
      chatId: clientChatId,
      text: [
        `❌ <b>Запись отменена (${booking.code})</b>`,
        `📅 ${when}`,
        `💈 Мастер: ${booking.barber.name}`,
        `🔹 Услуга: ${booking.service.name}`,
      ].join("\n"),
    });
  }

  if (booking.barber.telegramChatId) {
    await sendIdempotentMessage({
      bookingId: booking.id,
      type: "BARBER_CANCELLED",
      chatId: booking.barber.telegramChatId,
      text: [
        `❌ <b>Отмена записи (${booking.code})</b>`,
        `📅 ${when}`,
        `👤 Клиент: ${booking.client.name} (${booking.client.phone})`,
        `🔹 Услуга: ${booking.service.name}`,
      ].join("\n"),
    });
  }
}

export async function sendReminder24h(bookingId: string): Promise<boolean> {
  const { booking, settings } = await loadBookingWithRelations(bookingId);
  if (!booking) return false;
  const clientChatId = booking.telegramChatId ?? booking.client.telegramChatId;
  if (!clientChatId) return false;

  const tz = settings?.timezone ?? "Europe/Moscow";
  const when = formatDateTimeRu(booking.startAt, tz);
  const rescheduleUrl = `${getAppUrl()}/tg?action=reschedule&bookingId=${booking.id}`;

  const keyboard = new InlineKeyboard()
    .text("✅ Подтвердить", `confirm_booking:${booking.id}`)
    .webApp("🔄 Перенести", rescheduleUrl)
    .row()
    .text("❌ Отменить", `cancel_booking:${booking.id}`);

  return sendIdempotentMessage({
    bookingId: booking.id,
    type: "REMINDER_24H",
    chatId: clientChatId,
    replyMarkup: keyboard,
    text: [
      `⏰ <b>Напоминание: завтра ваш визит в ${settings?.name ?? "NOIR & BLADE"}</b>`,
      ``,
      `📅 <b>Когда:</b> ${when}`,
      `💈 <b>Мастер:</b> ${booking.barber.name}`,
      `🔹 <b>Услуга:</b> ${booking.service.name} (${booking.priceRub} ₽)`,
      settings?.address ? `📍 ${settings.address}` : "",
      ``,
      `Подтвердите, пожалуйста, визит кнопкой ниже:`,
    ]
      .filter(Boolean)
      .join("\n"),
  });
}

export async function sendReminder1h(bookingId: string): Promise<boolean> {
  const { booking, settings } = await loadBookingWithRelations(bookingId);
  if (!booking) return false;
  const clientChatId = booking.telegramChatId ?? booking.client.telegramChatId;
  if (!clientChatId) return false;

  const tz = settings?.timezone ?? "Europe/Moscow";
  const when = formatDateTimeRu(booking.startAt, tz);

  return sendIdempotentMessage({
    bookingId: booking.id,
    type: "REMINDER_1H",
    chatId: clientChatId,
    text: [
      `🔔 <b>Ждём вас через 1 час!</b>`,
      `📅 ${when}`,
      `💈 Мастер: ${booking.barber.name}`,
      `🔹 ${booking.service.name}`,
      settings?.address ? `📍 ${settings.address}` : "",
    ]
      .filter(Boolean)
      .join("\n"),
  });
}

export async function sendReviewRequest(bookingId: string): Promise<boolean> {
  const { booking } = await loadBookingWithRelations(bookingId);
  if (!booking) return false;
  const clientChatId = booking.telegramChatId ?? booking.client.telegramChatId;
  if (!clientChatId) return false;

  const keyboard = new InlineKeyboard()
    .text("1⭐", `rate_booking:${booking.id}:1`)
    .text("2⭐", `rate_booking:${booking.id}:2`)
    .text("3⭐", `rate_booking:${booking.id}:3`)
    .text("4⭐", `rate_booking:${booking.id}:4`)
    .text("5⭐", `rate_booking:${booking.id}:5`);

  return sendIdempotentMessage({
    bookingId: booking.id,
    type: "REVIEW_REQUEST",
    chatId: clientChatId,
    replyMarkup: keyboard,
    text: [
      `✨ <b>Спасибо за визит!</b>`,
      `Как прошла процедура «${booking.service.name}» у мастера <b>${booking.barber.name}</b>?`,
      ``,
      `Оцените визит от 1 до 5 звёзд:`,
    ].join("\n"),
  });
}
