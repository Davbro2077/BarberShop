import { NextResponse } from "next/server";
import { z } from "zod";
import {
  DEFAULT_WEEK_SCHEDULE,
  INITIAL_TIME_BLOCKS,
} from "@/data/admin-mock-data";
import { requireRole } from "@/lib/auth";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";

const scheduleSchema = z.object({
  days: z.array(
    z.object({
      dayOfWeek: z.number().int().min(0).max(6),
      isDayOff: z.boolean(),
      startTime: z.string().regex(/^\d{2}:\d{2}$/),
      endTime: z.string().regex(/^\d{2}:\d{2}$/),
    }),
  ),
});

export async function GET() {
  const auth = await requireRole(["BARBER", "ADMIN"]);
  if (auth.errorResponse) return auth.errorResponse;

  if (!isDatabaseConfigured() || !auth.session.barberId) {
    return NextResponse.json({
      schedule: DEFAULT_WEEK_SCHEDULE,
      timeBlocks: INITIAL_TIME_BLOCKS.filter(
        (b) => b.barberSlug === (auth.session.barberSlug ?? "artem-volkov"),
      ),
    });
  }

  const [schedules, timeBlocks] = await Promise.all([
    prisma.workingSchedule.findMany({
      where: { barberId: auth.session.barberId },
      orderBy: { dayOfWeek: "asc" },
    }),
    prisma.timeBlock.findMany({
      where: { barberId: auth.session.barberId, endAt: { gte: new Date() } },
      orderBy: { startAt: "asc" },
    }),
  ]);

  return NextResponse.json({ schedule: schedules, timeBlocks });
}

export async function PUT(request: Request) {
  const auth = await requireRole(["BARBER", "ADMIN"]);
  if (auth.errorResponse) return auth.errorResponse;

  const body = await request.json();
  const parsed = scheduleSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Некорректный график" }, { status: 400 });
  }

  if (!isDatabaseConfigured() || !auth.session.barberId) {
    return NextResponse.json({ ok: true, schedule: parsed.data.days });
  }

  const barberId = auth.session.barberId;
  await prisma.$transaction(
    parsed.data.days.map((d) =>
      prisma.workingSchedule.upsert({
        where: {
          barberId_dayOfWeek: { barberId, dayOfWeek: d.dayOfWeek },
        },
        update: {
          isDayOff: d.isDayOff,
          startTime: d.startTime,
          endTime: d.endTime,
        },
        create: {
          barberId,
          dayOfWeek: d.dayOfWeek,
          isDayOff: d.isDayOff,
          startTime: d.startTime,
          endTime: d.endTime,
        },
      }),
    ),
  );

  return NextResponse.json({ ok: true });
}
