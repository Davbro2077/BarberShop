import { NextResponse } from "next/server";
import { INITIAL_CLIENTS } from "@/data/admin-mock-data";
import { requireRole } from "@/lib/auth";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  const auth = await requireRole(["ADMIN"]);
  if (auth.errorResponse) return auth.errorResponse;

  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q")?.trim() ?? "";

  if (!isDatabaseConfigured()) {
    const filtered = INITIAL_CLIENTS.filter(
      (c) =>
        !q ||
        c.name.toLowerCase().includes(q.toLowerCase()) ||
        c.phone.includes(q),
    );
    return NextResponse.json({ clients: filtered });
  }

  const clients = await prisma.client.findMany({
    where: q
      ? {
          OR: [
            { name: { contains: q, mode: "insensitive" } },
            { phone: { contains: q } },
            { telegramUsername: { contains: q, mode: "insensitive" } },
          ],
        }
      : undefined,
    orderBy: { createdAt: "desc" },
    take: 100,
    include: {
      _count: { select: { bookings: true } },
    },
  });

  return NextResponse.json({ clients });
}
