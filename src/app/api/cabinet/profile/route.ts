import crypto from "crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { BARBERS, SHOP_INFO } from "@/data/mock-data";
import { requireRole } from "@/lib/auth";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";

const profilePatchSchema = z.object({
  bio: z.string().min(5).max(1500).optional(),
  approach: z.string().min(5).max(1000).optional(),
  specializations: z.array(z.string().min(1).max(60)).max(10).optional(),
  regenerateTelegramToken: z.boolean().optional(),
});

export async function GET() {
  const auth = await requireRole(["BARBER", "ADMIN"]);
  if (auth.errorResponse) return auth.errorResponse;

  if (!isDatabaseConfigured() || !auth.session.barberId) {
    const barber =
      BARBERS.find((b) => b.slug === auth.session.barberSlug) ?? BARBERS[0];
    return NextResponse.json({
      profile: barber,
      telegramBindLink: `https://t.me/${SHOP_INFO.telegramBotUsername}?start=barber_DEMO_TOKEN`,
    });
  }

  const [barber, settings] = await Promise.all([
    prisma.barber.findUnique({
      where: { id: auth.session.barberId },
      include: { portfolio: { orderBy: { sortOrder: "asc" } } },
    }),
    prisma.shopSettings.findUnique({ where: { id: "default" } }),
  ]);

  if (!barber) {
    return NextResponse.json({ error: "Профиль не найден" }, { status: 404 });
  }

  const botUsername =
    settings?.telegramBotUsername ?? SHOP_INFO.telegramBotUsername;
  const token =
    barber.telegramLinkToken ?? crypto.randomBytes(8).toString("hex");

  return NextResponse.json({
    profile: barber,
    telegramBindLink: `https://t.me/${botUsername}?start=barber_${token}`,
  });
}

export async function PATCH(request: Request) {
  const auth = await requireRole(["BARBER", "ADMIN"]);
  if (auth.errorResponse) return auth.errorResponse;

  const body = await request.json();
  const parsed = profilePatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Некорректные данные" }, { status: 400 });
  }

  if (!isDatabaseConfigured() || !auth.session.barberId) {
    return NextResponse.json({ ok: true });
  }

  const updated = await prisma.barber.update({
    where: { id: auth.session.barberId },
    data: {
      ...(parsed.data.bio !== undefined ? { bio: parsed.data.bio } : {}),
      ...(parsed.data.approach !== undefined
        ? { approach: parsed.data.approach }
        : {}),
      ...(parsed.data.specializations !== undefined
        ? { specializations: parsed.data.specializations }
        : {}),
      ...(parsed.data.regenerateTelegramToken
        ? { telegramLinkToken: crypto.randomBytes(10).toString("hex") }
        : {}),
    },
  });

  return NextResponse.json({ profile: updated });
}
