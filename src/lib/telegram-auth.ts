import crypto from "crypto";
import { NextResponse } from "next/server";

export interface TelegramInitUser {
  id: number;
  first_name: string;
  last_name?: string;
  username?: string;
  language_code?: string;
}

export interface ValidatedTelegramInitData {
  user: TelegramInitUser;
  authDate: number;
  queryId?: string;
  startParam?: string;
}

const MAX_AUTH_AGE_SECONDS = 60 * 60 * 24; // 24 часа

/**
 * Криптографическая проверка Telegram.WebApp.initData по спецификации Telegram:
 * secret_key = HMAC_SHA256("WebAppData", botToken)
 * hash = HMAC_SHA256(secret_key, sorted_data_check_string).hex
 */
export function validateTelegramInitData(
  rawInitData: string,
  botToken: string,
  nowEpochSeconds = Math.floor(Date.now() / 1000),
): ValidatedTelegramInitData | null {
  if (!rawInitData || !botToken) return null;

  const params = new URLSearchParams(rawInitData);
  const hash = params.get("hash");
  if (!hash) return null;

  params.delete("hash");

  const dataCheckString = Array.from(params.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, value]) => `${key}=${value}`)
    .join("\n");

  const secretKey = crypto
    .createHmac("sha256", "WebAppData")
    .update(botToken)
    .digest();

  const computedHashHex = crypto
    .createHmac("sha256", secretKey)
    .update(dataCheckString)
    .digest("hex");

  const hashBuf = Buffer.from(hash, "hex");
  const computedBuf = Buffer.from(computedHashHex, "hex");
  if (
    hashBuf.length !== computedBuf.length ||
    !crypto.timingSafeEqual(hashBuf, computedBuf)
  ) {
    return null;
  }

  const authDate = Number(params.get("auth_date") || "0");
  if (!Number.isFinite(authDate) || authDate <= 0) return null;
  if (Math.abs(nowEpochSeconds - authDate) > MAX_AUTH_AGE_SECONDS) {
    return null;
  }

  const userRaw = params.get("user");
  if (!userRaw) return null;

  try {
    const user = JSON.parse(userRaw) as TelegramInitUser;
    if (!user || typeof user.id !== "number" || !user.first_name) {
      return null;
    }
    return {
      user,
      authDate,
      queryId: params.get("query_id") ?? undefined,
      startParam: params.get("start_param") ?? undefined,
    };
  } catch {
    return null;
  }
}

export function requireTelegramMiniAppAuth(
  request: Request,
):
  | { tgData: ValidatedTelegramInitData; errorResponse: null }
  | { tgData: null; errorResponse: NextResponse } {
  const rawInitData = request.headers.get("x-telegram-init-data") ?? "";
  const botToken = process.env.TELEGRAM_BOT_TOKEN ?? "";

  if (!botToken) {
    return {
      tgData: null,
      errorResponse: NextResponse.json(
        { error: "TELEGRAM_BOT_TOKEN не настроен на сервере" },
        { status: 503 },
      ),
    };
  }

  const validated = validateTelegramInitData(rawInitData, botToken);
  if (!validated) {
    return {
      tgData: null,
      errorResponse: NextResponse.json(
        { error: "Невалидная подпись Telegram initData" },
        { status: 401 },
      ),
    };
  }

  return { tgData: validated, errorResponse: null };
}
