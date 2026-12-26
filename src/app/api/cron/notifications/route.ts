import crypto from "crypto";
import { NextResponse } from "next/server";
import {
  sendReminder1h,
  sendReminder24h,
  sendReviewRequest,
} from "@/lib/notifications";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";

function verifyCronAuth(request: Request): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret) return true;
  const authHeader = request.headers.get("authorization") ?? "";
  const expected = `Bearer ${secret}`;
  const a = Buffer.from(authHeader);
  const b = Buffer.from(expected);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

async function runNotificationCron(request: Request) {
  if (!verifyCronAuth(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!isDatabaseConfigured()) {
    return NextResponse.json({
      ok: true,
      mode: "no-db",
      sent24h: 0,
      sent1h: 0,
      sentReview: 0,
    });
  }

  const now = Date.now();
  const min24h = new Date(now + 23 * 60 * 60 * 1000);
  const max24h = new Date(now + 24.5 * 60 * 60 * 1000);

  const min1h = new Date(now + 30 * 60 * 1000);
  const max1h = new Date(now + 75 * 60 * 1000);

  const reviewReadyBefore = new Date(now - 30 * 60 * 1000);
  const reviewCutoffAfter = new Date(now - 48 * 60 * 60 * 1000);

  const [candidates24h, candidates1h, candidatesReview] = await Promise.all([
    prisma.booking.findMany({
      where: {
        status: { in: ["PENDING", "CONFIRMED"] },
        startAt: { gte: min24h, lte: max24h },
        notifications: { none: { type: "REMINDER_24H" } },
      },
      select: { id: true },
    }),
    prisma.booking.findMany({
      where: {
        status: { in: ["PENDING", "CONFIRMED"] },
        startAt: { gte: min1h, lte: max1h },
        notifications: { none: { type: "REMINDER_1H" } },
      },
      select: { id: true },
    }),
    prisma.booking.findMany({
      where: {
        review: null,
        notifications: { none: { type: "REVIEW_REQUEST" } },
        OR: [
          {
            status: "COMPLETED",
            updatedAt: { gte: reviewCutoffAfter },
          },
          {
            status: { in: ["CONFIRMED", "COMPLETED"] },
            endAt: { lte: reviewReadyBefore, gte: reviewCutoffAfter },
          },
        ],
      },
      select: { id: true },
    }),
  ]);

  let sent24h = 0;
  let sent1h = 0;
  let sentReview = 0;

  for (const b of candidates24h) {
    if (await sendReminder24h(b.id)) sent24h += 1;
  }
  for (const b of candidates1h) {
    if (await sendReminder1h(b.id)) sent1h += 1;
  }
  for (const b of candidatesReview) {
    if (await sendReviewRequest(b.id)) sentReview += 1;
  }

  return NextResponse.json({
    ok: true,
    sent24h,
    sent1h,
    sentReview,
    checkedAt: new Date(now).toISOString(),
  });
}

export async function GET(request: Request) {
  return runNotificationCron(request);
}

export async function POST(request: Request) {
  return runNotificationCron(request);
}
