import { NextResponse } from "next/server";
import { z } from "zod";
import { REVIEWS } from "@/data/mock-data";
import { requireRole } from "@/lib/auth";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";

const moderateSchema = z.object({
  id: z.string().min(1),
  isPublished: z.boolean(),
});

export async function GET() {
  const auth = await requireRole(["ADMIN"]);
  if (auth.errorResponse) return auth.errorResponse;

  if (!isDatabaseConfigured()) {
    return NextResponse.json({
      reviews: REVIEWS.map((r) => ({ ...r, isPublished: true })),
    });
  }

  const reviews = await prisma.review.findMany({
    orderBy: { createdAt: "desc" },
    include: { barber: { select: { name: true, slug: true } } },
  });

  return NextResponse.json({ reviews });
}

export async function PATCH(request: Request) {
  const auth = await requireRole(["ADMIN"]);
  if (auth.errorResponse) return auth.errorResponse;

  const body = await request.json();
  const parsed = moderateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Некорректные данные" }, { status: 400 });
  }

  if (!isDatabaseConfigured()) {
    return NextResponse.json({ ok: true });
  }

  const updated = await prisma.review.update({
    where: { id: parsed.data.id },
    data: { isPublished: parsed.data.isPublished },
  });

  return NextResponse.json({ review: updated });
}
