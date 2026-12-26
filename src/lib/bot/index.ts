import { Bot, InlineKeyboard, Keyboard } from "grammy";
import { SHOP_INFO } from "@/data/mock-data";
import { sendBookingCancelledNotifications } from "@/lib/notifications";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";

function getAppUrl(): string {
  return (
    process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "") ||
    "https://barbershop.vercel.app"
  );
}

function buildMainMenuKeyboard(): Keyboard {
  const miniAppUrl = `${getAppUrl()}/tg`;
  return new Keyboard()
    .webApp("✂️ Записаться", miniAppUrl)
    .row()
    .text("📅 Мои записи")
    .text("📍 Контакты")
    .resized();
}

export function createTelegramBot(): Bot | null {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) return null;

  const bot = new Bot(token);

  // /start (включая deep links booking_<token> и barber_<token>)
  bot.command("start", async (ctx) => {
    const payload = ctx.match?.trim();
    const chatId = String(ctx.chat.id);
    const tgUserId = ctx.from ? String(ctx.from.id) : chatId;
    const tgUsername = ctx.from?.username ? `@${ctx.from.username}` : null;

    if (payload?.startsWith("booking_") && isDatabaseConfigured()) {
      const linkToken = payload.replace("booking_", "");
      const booking = await prisma.booking.findUnique({
        where: { telegramLinkToken: linkToken },
        include: { barber: true, service: true, client: true },
      });

      if (booking) {
        await prisma.$transaction([
          prisma.booking.update({
            where: { id: booking.id },
            data: { telegramChatId: chatId },
          }),
          prisma.client.update({
            where: { id: booking.clientId },
            data: {
              telegramUserId: tgUserId,
              telegramChatId: chatId,
              telegramUsername: tgUsername,
            },
          }),
        ]);

        const when = new Intl.DateTimeFormat("ru-RU", {
          timeZone: "Europe/Moscow",
          day: "numeric",
          month: "long",
          hour: "2-digit",
          minute: "2-digit",
        }).format(booking.startAt);

        await ctx.reply(
          [
            `✅ <b>Запись ${booking.code} привязана к вашему Telegram!</b>`,
            ``,
            `📅 ${when}`,
            `💈 Мастер: ${booking.barber.name}`,
            `🔹 Услуга: ${booking.service.name} (${booking.priceRub} ₽)`,
            ``,
            `Мы пришлём напоминание за 24 часа и за 1 час до визита.`,
          ].join("\n"),
          { parse_mode: "HTML", reply_markup: buildMainMenuKeyboard() },
        );
        return;
      }
    }

    if (payload?.startsWith("barber_") && isDatabaseConfigured()) {
      const linkToken = payload.replace("barber_", "");
      const barber = await prisma.barber.findUnique({
        where: { telegramLinkToken: linkToken },
      });

      if (barber) {
        await prisma.barber.update({
          where: { id: barber.id },
          data: {
            telegramChatId: chatId,
            telegramUsername: tgUsername,
          },
        });
        await ctx.reply(
          `💈 <b>Готово, ${barber.name}!</b>\nТеперь вы будете мгновенно получать уведомления о новых записях, переносах и отменах к вам.`,
          { parse_mode: "HTML", reply_markup: buildMainMenuKeyboard() },
        );
        return;
      }
    }

    await ctx.reply(
      `Добро пожаловать в <b>${SHOP_INFO.name}</b>!\n\nНажмите «✂️ Записаться», чтобы открыть удобный Mini App и выбрать услугу, мастера и время.`,
      { parse_mode: "HTML", reply_markup: buildMainMenuKeyboard() },
    );
  });

  // Кнопка «Мои записи»
  bot.hears("📅 Мои записи", async (ctx) => {
    const chatId = String(ctx.chat.id);
    const tgUserId = ctx.from ? String(ctx.from.id) : chatId;
    const miniAppUrl = `${getAppUrl()}/tg`;

    if (!isDatabaseConfigured()) {
      await ctx.reply("Откройте Mini App, чтобы посмотреть ваши записи:", {
        reply_markup: new InlineKeyboard().webApp("Открыть Мои записи", miniAppUrl),
      });
      return;
    }

    const bookings = await prisma.booking.findMany({
      where: {
        status: { in: ["PENDING", "CONFIRMED"] },
        startAt: { gte: new Date() },
        OR: [{ telegramChatId: chatId }, { client: { telegramUserId: tgUserId } }],
      },
      orderBy: { startAt: "asc" },
      take: 5,
      include: { barber: true, service: true },
    });

    if (bookings.length === 0) {
      await ctx.reply("У вас пока нет предстоящих записей.", {
        reply_markup: new InlineKeyboard().webApp("✂️ Записаться сейчас", miniAppUrl),
      });
      return;
    }

    const lines = bookings.map((b) => {
      const when = new Intl.DateTimeFormat("ru-RU", {
        timeZone: "Europe/Moscow",
        day: "numeric",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
      }).format(b.startAt);
      return `• <b>${when}</b> — ${b.service.name} (${b.barber.name}, ${b.priceRub} ₽)`;
    });

    await ctx.reply(
      `📅 <b>Ваши ближайшие записи:</b>\n\n${lines.join("\n")}`,
      {
        parse_mode: "HTML",
        reply_markup: new InlineKeyboard().webApp("Управлять в Mini App", miniAppUrl),
      },
    );
  });

  // Кнопка «Контакты»
  bot.hears("📍 Контакты", async (ctx) => {
    const settings = isDatabaseConfigured()
      ? await prisma.shopSettings.findUnique({ where: { id: "default" } })
      : null;

    await ctx.reply(
      [
        `💈 <b>${settings?.name ?? SHOP_INFO.name}</b>`,
        `📍 ${settings?.address ?? SHOP_INFO.address}`,
        `🕒 ${settings?.workHoursText ?? SHOP_INFO.workHoursText}`,
        `📞 ${settings?.phone ?? SHOP_INFO.phone}`,
      ].join("\n"),
      { parse_mode: "HTML" },
    );
  });

  // Inline: Подтвердить запись из напоминания 24ч
  bot.callbackQuery(/^confirm_booking:(.+)$/, async (ctx) => {
    const bookingId = ctx.match[1];
    if (isDatabaseConfigured()) {
      await prisma.booking
        .update({ where: { id: bookingId }, data: { status: "CONFIRMED" } })
        .catch(() => {});
    }
    await ctx.answerCallbackQuery({ text: "Визит подтверждён!" });
    await ctx.editMessageReplyMarkup({ reply_markup: undefined }).catch(() => {});
    await ctx.reply("✅ Спасибо! Ждём вас в назначенное время.");
  });

  // Inline: Отменить запись из напоминания 24ч
  bot.callbackQuery(/^cancel_booking:(.+)$/, async (ctx) => {
    const bookingId = ctx.match[1];
    if (isDatabaseConfigured()) {
      await prisma.booking
        .update({
          where: { id: bookingId },
          data: { status: "CANCELLED", cancelledAt: new Date() },
        })
        .catch(() => {});
      await sendBookingCancelledNotifications(bookingId);
    }
    await ctx.answerCallbackQuery({ text: "Запись отменена" });
    await ctx.editMessageReplyMarkup({ reply_markup: undefined }).catch(() => {});
    await ctx.reply("❌ Запись отменена. Будем рады видеть вас в другой раз!");
  });

  // Inline: Оценка 1–5 звёзд после визита
  bot.callbackQuery(/^rate_booking:(.+):([1-5])$/, async (ctx) => {
    const bookingId = ctx.match[1];
    const rating = Number(ctx.match[2]);
    const chatId = String(ctx.chat?.id ?? ctx.from.id);

    if (isDatabaseConfigured()) {
      const booking = await prisma.booking.findUnique({
        where: { id: bookingId },
        include: { client: true, service: true },
      });

      if (booking) {
        await prisma.review.upsert({
          where: { bookingId: booking.id },
          update: { rating },
          create: {
            bookingId: booking.id,
            barberId: booking.barberId,
            clientId: booking.clientId,
            authorName: booking.client.name,
            serviceName: booking.service.name,
            rating,
            isPublished: true,
          },
        });

        await prisma.telegramBotSession.upsert({
          where: { chatId },
          update: { awaitingReview: booking.id },
          create: { chatId, awaitingReview: booking.id },
        });
      }
    }

    await ctx.answerCallbackQuery({ text: `Оценка ${rating}★ сохранена` });
    await ctx.editMessageReplyMarkup({ reply_markup: undefined }).catch(() => {});
    await ctx.reply(
      `Спасибо за оценку <b>${rating}⭐</b>!\nНапишите, пожалуйста, короткий текстовый комментарий о визите или нажмите «Пропустить»:`,
      {
        parse_mode: "HTML",
        reply_markup: new InlineKeyboard().text(
          "Пропустить",
          `skip_review:${bookingId}`,
        ),
      },
    );
  });

  // Inline: Пропустить текстовый комментарий к отзыву
  bot.callbackQuery(/^skip_review:(.+)$/, async (ctx) => {
    const chatId = String(ctx.chat?.id ?? ctx.from.id);
    if (isDatabaseConfigured()) {
      await prisma.telegramBotSession
        .update({ where: { chatId }, data: { awaitingReview: null } })
        .catch(() => {});
    }
    await ctx.answerCallbackQuery();
    await ctx.reply("Благодарим за обратную связь! До новой встречи 💈");
  });

  // Текстовый комментарий к отзыву (serverless-безопасно через TelegramBotSession)
  bot.on("message:text", async (ctx) => {
    if (!isDatabaseConfigured()) return;
    const chatId = String(ctx.chat.id);
    const session = await prisma.telegramBotSession.findUnique({
      where: { chatId },
    });

    if (!session?.awaitingReview) return;

    const text = ctx.message.text.trim();
    if (!text || text.startsWith("/")) return;

    await prisma.review
      .update({
        where: { bookingId: session.awaitingReview },
        data: { comment: text.slice(0, 1000) },
      })
      .catch(() => {});

    await prisma.telegramBotSession.update({
      where: { chatId },
      data: { awaitingReview: null },
    });

    await ctx.reply(
      "🙏 Спасибо! Ваш отзыв сохранён и поможет другим гостям выбрать мастера.",
      { reply_markup: buildMainMenuKeyboard() },
    );
  });

  return bot;
}
