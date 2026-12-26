import { NextResponse } from "next/server";
import { z } from "zod";
import { requireRole } from "@/lib/auth";
import {
  sendBookingCancelledNotifications,
  sendReviewRequest,
} from "@/lib/notifications";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";

const patchStatusSchema = z.object({
  status: z.enum(["PENDING", "CONFIRMED", "COMPLETED", "CANCELLED", "NO_SHOW"]),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireRole(["BARBER", "ADMIN"]);
  if (auth.errorResponse) return auth.errorResponse;

  const { id } = await context.params;
  const body = await request.json();
  const parsed = patchStatusSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Некорректный статус" }, { status: 400 });
  }

  if (!isDatabaseConfigured()) {
    return NextResponse.json({
      booking: { id, status: parsed.data.status },
    });
  }

  const booking = await prisma.booking.findUnique({ where: { id } });
  if (!booking) {
    return NextResponse.json({ error: "Запись не найдена" }, { status: 404 });
  }

  // Строгая изоляция: мастер может менять только свои записи
  if (
    auth.session.role === "BARBER" &&
    booking.barberId !== auth.session.barberId
  ) {
    return NextResponse.json(
      { error: "Нет доступа к записи другого мастера" },
      { status: 403 },
    );
  }

  const updated = await prisma.booking.update({
    where: { id },
    data: {
      status: parsed.data.status,
      completedAt: parsed.data.status === "COMPLETED" ? new Date() : booking.completedAt,
      cancelledAt: parsed.data.status === "CANCELLED" ? new Date() : booking.cancelledAt,
    },
  });

  if (parsed.data.status === "COMPLETED") {
    await sendReviewRequest(updated.id);
  } else if (parsed.data.status === "CANCELLED") {
    await sendBookingCancelledNotifications(updated.id);
  }

  return NextResponse.json({ booking: updated });
}
