import { NextResponse } from "next/server";
import { getReviewsForBarber } from "@/data/mock-data";
import { requireRole } from "@/lib/auth";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";

export async function GET() {
  const auth = await requireRole(["BARBER", "ADMIN"]);
  if (auth.errorResponse) return auth.errorResponse;

  if (!isDatabaseConfigured() || !auth.session.barberId) {
    const slug = auth.session.barberSlug ?? "artem-volkov";
    return NextResponse.json({ reviews: getReviewsForBarber(slug) });
  }

  const reviews = await prisma.review.findMany({
    where: { barberId: auth.session.barberId },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ reviews });
}
