import { NextResponse } from "next/server";
import { z } from "zod";
import { requireRole } from "@/lib/auth";
import {
  sendBookingCancelledNotifications,
  sendReviewRequest,
} from "@/lib/notifications";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";

const patchBookingSchema = z.object({
  status: z
    .enum(["PENDING", "CONFIRMED", "COMPLETED", "CANCELLED", "NO_SHOW"])
    .optional(),
  comment: z.string().max(500).optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireRole(["ADMIN"]);
  if (auth.errorResponse) return auth.errorResponse;

  const { id } = await context.params;
  const body = await request.json();
  const parsed = patchBookingSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Некорректные данные" }, { status: 400 });
  }

  if (!isDatabaseConfigured()) {
    return NextResponse.json({ booking: { id, ...parsed.data } });
  }

  const updated = await prisma.booking.update({
    where: { id },
    data: {
      ...(parsed.data.status ? { status: parsed.data.status } : {}),
      ...(parsed.data.status === "COMPLETED"
        ? { completedAt: new Date() }
        : {}),
      ...(parsed.data.status === "CANCELLED"
        ? { cancelledAt: new Date() }
        : {}),
      ...(parsed.data.comment !== undefined
        ? { comment: parsed.data.comment }
        : {}),
    },
  });

  if (parsed.data.status === "COMPLETED") {
    await sendReviewRequest(updated.id);
  } else if (parsed.data.status === "CANCELLED") {
    await sendBookingCancelledNotifications(updated.id);
  }

  return NextResponse.json({ booking: updated });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireRole(["ADMIN"]);
  if (auth.errorResponse) return auth.errorResponse;

  const { id } = await context.params;
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ ok: true });
  }

  await prisma.booking.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
