import { NextResponse } from "next/server";
import { BookingRuleError, cancelBookingTransactional } from "@/lib/bookings";
import { sendBookingCancelledNotifications } from "@/lib/notifications";
import { isDatabaseConfigured } from "@/lib/prisma";
import { requireTelegramMiniAppAuth } from "@/lib/telegram-auth";

export async function POST(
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
    const body = await request.json().catch(() => ({}));
    const reason =
      typeof body?.reason === "string" ? body.reason.slice(0, 300) : undefined;

    const booking = await cancelBookingTransactional({
      bookingId: id,
      reason,
      ownerTelegramUserId: String(auth.tgData.user.id),
    });

    await sendBookingCancelledNotifications(booking.id);

    return NextResponse.json({ booking });
  } catch (err) {
    if (err instanceof BookingRuleError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json(
      { error: "Ошибка при отмене записи" },
      { status: 500 },
    );
  }
}
