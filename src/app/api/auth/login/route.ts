import { NextResponse } from "next/server";
import { z } from "zod";
import {
  setSessionCookie,
  signSessionToken,
  verifyPassword,
  type SessionPayload,
} from "@/lib/auth";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";

const loginSchema = z.object({
  email: z.string().email("Введите корректный email"),
  password: z.string().min(4, "Введите пароль"),
});

// Демо-аккаунты используются только если DATABASE_URL ещё не подключён
const FALLBACK_ACCOUNTS: Array<{
  email: string;
  password: string;
  payload: SessionPayload;
}> = [
  {
    email: "admin@noirblade.ru",
    password: "Admin123!",
    payload: {
      sub: "demo-admin",
      email: "admin@noirblade.ru",
      role: "ADMIN",
      barberId: null,
      barberSlug: null,
      name: "Администратор",
    },
  },
  {
    email: "artem@noirblade.ru",
    password: "Barber123!",
    payload: {
      sub: "demo-barber-1",
      email: "artem@noirblade.ru",
      role: "BARBER",
      barberId: "brb-1",
      barberSlug: "artem-volkov",
      name: "Артём Волков",
    },
  },
];

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Некорректные данные" },
        { status: 400 },
      );
    }

    const email = parsed.data.email.trim().toLowerCase();
    const password = parsed.data.password;

    let sessionPayload: SessionPayload | null = null;

    if (isDatabaseConfigured()) {
      const user = await prisma.user.findUnique({
        where: { email },
        include: {
          barber: { select: { id: true, slug: true, name: true } },
        },
      });

      if (!user || !user.isActive) {
        return NextResponse.json(
          { error: "Неверный email или пароль" },
          { status: 401 },
        );
      }

      const ok = await verifyPassword(password, user.passwordHash);
      if (!ok) {
        return NextResponse.json(
          { error: "Неверный email или пароль" },
          { status: 401 },
        );
      }

      sessionPayload = {
        sub: user.id,
        email: user.email,
        role: user.role,
        barberId: user.barber?.id ?? null,
        barberSlug: user.barber?.slug ?? null,
        name:
          user.barber?.name ??
          (user.role === "ADMIN" ? "Администратор" : user.email),
      };
    } else {
      const match = FALLBACK_ACCOUNTS.find(
        (acc) => acc.email === email && acc.password === password,
      );
      if (!match) {
        return NextResponse.json(
          {
            error:
              "Неверный email или пароль (в демо-режиме используйте admin@noirblade.ru / Admin123! или artem@noirblade.ru / Barber123!)",
          },
          { status: 401 },
        );
      }
      sessionPayload = match.payload;
    }

    const token = await signSessionToken(sessionPayload);
    const response = NextResponse.json({ user: sessionPayload });
    setSessionCookie(response, token);
    return response;
  } catch {
    return NextResponse.json(
      { error: "Ошибка сервера при авторизации" },
      { status: 500 },
    );
  }
}
