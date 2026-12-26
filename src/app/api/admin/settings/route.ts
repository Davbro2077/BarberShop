import { NextResponse } from "next/server";
import { z } from "zod";
import { SHOP_INFO } from "@/data/mock-data";
import { requireRole } from "@/lib/auth";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";

const settingsPatchSchema = z.object({
  name: z.string().min(2).optional(),
  phone: z.string().min(5).optional(),
  address: z.string().min(5).optional(),
  workHoursText: z.string().min(3).optional(),
  telegramBotUsername: z.string().min(3).optional(),
  slotStepMin: z.number().int().min(15).max(60).optional(),
  timezone: z.string().min(3).optional(),
});

export async function GET() {
  const auth = await requireRole(["ADMIN"]);
  if (auth.errorResponse) return auth.errorResponse;

  if (!isDatabaseConfigured()) {
    return NextResponse.json({ settings: SHOP_INFO });
  }

  const settings = await prisma.shopSettings.findUnique({
    where: { id: "default" },
  });
  return NextResponse.json({ settings: settings ?? SHOP_INFO });
}

export async function PATCH(request: Request) {
  const auth = await requireRole(["ADMIN"]);
  if (auth.errorResponse) return auth.errorResponse;

  const body = await request.json();
  const parsed = settingsPatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Некорректные настройки" }, { status: 400 });
  }

  if (!isDatabaseConfigured()) {
    return NextResponse.json({ ok: true, settings: parsed.data });
  }

  const updated = await prisma.shopSettings.update({
    where: { id: "default" },
    data: parsed.data,
  });

  return NextResponse.json({ settings: updated });
}
