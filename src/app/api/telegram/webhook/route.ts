import crypto from "crypto";
import { webhookCallback } from "grammy";
import { NextResponse } from "next/server";
import { createTelegramBot } from "@/lib/bot";

function verifyWebhookSecret(request: Request): boolean {
  const expected = process.env.TELEGRAM_WEBHOOK_SECRET;
  if (!expected) return true; // В dev без секрета пропускаем, в prod обязательно задаётся
  const provided = request.headers.get("x-telegram-bot-api-secret-token") ?? "";
  const a = Buffer.from(provided);
  const b = Buffer.from(expected);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export async function POST(request: Request) {
  if (!verifyWebhookSecret(request)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const bot = createTelegramBot();
  if (!bot) {
    return NextResponse.json(
      { error: "TELEGRAM_BOT_TOKEN не настроен" },
      { status: 503 },
    );
  }

  const handler = webhookCallback(bot, "std/http");
  return handler(request);
}
