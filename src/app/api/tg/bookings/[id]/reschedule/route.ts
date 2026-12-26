import { NextResponse } from "next/server";
import { z } from "zod";
import {
  BookingRuleError,
  SlotUnavailableError,
  rescheduleBookingTransactional,
} from "@/lib/bookings";
import { sendBookingRescheduledNotifications } from "@/lib/notifications";
import { isDatabaseConfigured } from "@/lib/prisma";
import { requireTelegramMiniAppAuth } from "@/lib/telegram-auth";

const rescheduleSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  time: z.string().regex(/^\d{2}:\d{2}$/),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = requireTelegramMiniAppAuth(request);
  if (auth.errorResponse) return auth.errorResponse;

  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: "База данных не настроена" },
      { status: 503 },
    );
  }

  try {
    const { id } = await context.params;
    const body = await request.json();
    const parsed = rescheduleSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Некорректные дата или время" },
        { status: 400 },
      );
    }

    const result = await rescheduleBookingTransactional({
      bookingId: id,
      newDate: parsed.data.date,
      newTime: parsed.data.time,
      ownerTelegramUserId: String(auth.tgData.user.id),
    });

    await sendBookingRescheduledNotifications(
      result.booking.id,
      result.previousStartAt,
    );

    return NextResponse.json({ booking: result.booking });
  } catch (err) {
    if (err instanceof SlotUnavailableError) {
      return NextResponse.json({ error: err.message }, { status: 409 });
    }
    if (err instanceof BookingRuleError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json(
      { error: "Ошибка при переносе записи" },
      { status: 500 },
    );
  }
}
