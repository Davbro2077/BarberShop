import { NextResponse } from "next/server";
import { z } from "zod";
import { SERVICE_CATEGORIES, SERVICES } from "@/data/mock-data";
import { requireRole } from "@/lib/auth";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";

const createServiceSchema = z.object({
  categorySlug: z.string().min(1),
  name: z.string().min(2),
  description: z.string().optional(),
  durationMin: z.number().int().min(10).max(240),
  priceRub: z.number().int().min(100),
  isPopular: z.boolean().default(false),
});

export async function GET() {
  const auth = await requireRole(["ADMIN"]);
  if (auth.errorResponse) return auth.errorResponse;

  if (!isDatabaseConfigured()) {
    return NextResponse.json({
      categories: SERVICE_CATEGORIES,
      services: SERVICES,
    });
  }

  const [categories, services] = await Promise.all([
    prisma.serviceCategory.findMany({ orderBy: { sortOrder: "asc" } }),
    prisma.service.findMany({
      orderBy: { sortOrder: "asc" },
      include: { category: { select: { slug: true, name: true } } },
    }),
  ]);

  return NextResponse.json({ categories, services });
}

export async function POST(request: Request) {
  const auth = await requireRole(["ADMIN"]);
  if (auth.errorResponse) return auth.errorResponse;

  const body = await request.json();
  const parsed = createServiceSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Некорректные данные услуги" }, { status: 400 });
  }

  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { service: { id: `demo-${Date.now()}`, ...parsed.data } },
      { status: 201 },
    );
  }

  const category = await prisma.serviceCategory.findUnique({
    where: { slug: parsed.data.categorySlug },
  });
  if (!category) {
    return NextResponse.json({ error: "Категория не найдена" }, { status: 404 });
  }

  const service = await prisma.service.create({
    data: {
      categoryId: category.id,
      slug: `service-${Date.now()}`,
      name: parsed.data.name.trim(),
      description: parsed.data.description ?? "",
      durationMin: parsed.data.durationMin,
      priceRub: parsed.data.priceRub,
      isPopular: parsed.data.isPopular,
      isActive: true,
    },
  });

  return NextResponse.json({ service }, { status: 201 });
}
