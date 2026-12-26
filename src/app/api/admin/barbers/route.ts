import crypto from "crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { BARBERS } from "@/data/mock-data";
import { hashPassword, requireRole } from "@/lib/auth";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";

const createBarberSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6).default("Barber123!"),
  grade: z.enum(["JUNIOR", "BARBER", "SENIOR", "TOP", "BRAND"]).default("BARBER"),
  experienceYears: z.number().int().min(1).max(40).default(2),
  bio: z.string().default("Мастер барбершопа NOIR & BLADE."),
  approach: z.string().default("Точность кроя и внимание к деталям."),
  specializations: z.array(z.string()).default(["Мужские стрижки", "Борода"]),
});

export async function GET() {
  const auth = await requireRole(["ADMIN"]);
  if (auth.errorResponse) return auth.errorResponse;

  if (!isDatabaseConfigured()) {
    return NextResponse.json({ barbers: BARBERS });
  }

  const barbers = await prisma.barber.findMany({
    orderBy: { sortOrder: "asc" },
    include: {
      user: { select: { email: true, isActive: true } },
      _count: { select: { bookings: true, reviews: true } },
    },
  });

  return NextResponse.json({ barbers });
}

export async function POST(request: Request) {
  const auth = await requireRole(["ADMIN"]);
  if (auth.errorResponse) return auth.errorResponse;

  const body = await request.json();
  const parsed = createBarberSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Некорректные данные" },
      { status: 400 },
    );
  }

  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { barber: { id: `demo-${Date.now()}`, ...parsed.data } },
      { status: 201 },
    );
  }

  const email = parsed.data.email.trim().toLowerCase();
  const slug =
    parsed.data.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || `barber-${Date.now()}`;

  const passwordHash = await hashPassword(parsed.data.password);

  const created = await prisma.$transaction(async (tx) => {
    const user = await tx.user.create({
      data: {
        email,
        passwordHash,
        role: "BARBER",
        isActive: true,
      },
    });

    const barber = await tx.barber.create({
      data: {
        userId: user.id,
        slug: `${slug}-${crypto.randomInt(10, 99)}`,
        name: parsed.data.name.trim(),
        grade: parsed.data.grade,
        experienceYears: parsed.data.experienceYears,
        bio: parsed.data.bio,
        approach: parsed.data.approach,
        specializations: parsed.data.specializations,
        avatarUrl:
          "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=900&q=80",
        telegramLinkToken: crypto.randomBytes(10).toString("hex"),
      },
    });

    // Создаём базовый недельный график Пн–Сб
    await tx.workingSchedule.createMany({
      data: [0, 1, 2, 3, 4, 5, 6].map((dayOfWeek) => ({
        barberId: barber.id,
        dayOfWeek,
        isDayOff: dayOfWeek === 0,
        startTime: "10:00",
        endTime: "21:00",
      })),
    });

    return barber;
  });

  return NextResponse.json({ barber: created }, { status: 201 });
}
