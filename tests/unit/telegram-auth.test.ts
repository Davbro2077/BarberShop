import crypto from "crypto";
import { describe, expect, it } from "vitest";
import { validateTelegramInitData } from "@/lib/telegram-auth";

const BOT_TOKEN = "123456789:TEST_TELEGRAM_BOT_TOKEN_SECRET";

function buildSignedInitData(params: {
  user: Record<string, unknown>;
  authDate: number;
  botToken?: string;
}): string {
  const sp = new URLSearchParams();
  sp.set("auth_date", String(params.authDate));
  sp.set("query_id", "AAHdF6IQAAAAAN0XohDhrOrc");
  sp.set("user", JSON.stringify(params.user));

  const dataCheckString = Array.from(sp.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([k, v]) => `${k}=${v}`)
    .join("\n");

  const secretKey = crypto
    .createHmac("sha256", "WebAppData")
    .update(params.botToken ?? BOT_TOKEN)
    .digest();

  const hash = crypto
    .createHmac("sha256", secretKey)
    .update(dataCheckString)
    .digest("hex");

  sp.set("hash", hash);
  return sp.toString();
}

describe("Валидация Telegram Mini App initData (HMAC-SHA256)", () => {
  it("пропускает корректно подписанный initData", () => {
    const now = 1_750_000_000;
    const raw = buildSignedInitData({
      user: { id: 987654321, first_name: "Александр", username: "alex_barber" },
      authDate: now - 60,
    });

    const result = validateTelegramInitData(raw, BOT_TOKEN, now);
    expect(result).not.toBeNull();
    expect(result?.user.id).toBe(987654321);
    expect(result?.user.first_name).toBe("Александр");
    expect(result?.user.username).toBe("alex_barber");
  });

  it("отклоняет initData с поддельным hash или другим токеном", () => {
    const now = 1_750_000_000;
    const raw = buildSignedInitData({
      user: { id: 12345, first_name: "Hacker" },
      authDate: now - 10,
      botToken: "WRONG_BOT_TOKEN",
    });

    expect(validateTelegramInitData(raw, BOT_TOKEN, now)).toBeNull();
  });

  it("отклоняет просроченный auth_date (> 24 часов)", () => {
    const now = 1_750_000_000;
    const raw = buildSignedInitData({
      user: { id: 12345, first_name: "OldSession" },
      authDate: now - 60 * 60 * 25,
    });

    expect(validateTelegramInitData(raw, BOT_TOKEN, now)).toBeNull();
  });

  it("отклоняет пустую строку или отсутствие hash", () => {
    expect(validateTelegramInitData("", BOT_TOKEN)).toBeNull();
    expect(validateTelegramInitData("auth_date=12345", BOT_TOKEN)).toBeNull();
  });
});
