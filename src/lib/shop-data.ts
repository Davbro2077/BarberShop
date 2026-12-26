import {
  BARBERS,
  REVIEWS,
  SERVICE_CATEGORIES,
  SERVICES,
  SHOP_INFO,
  getUpcomingDaysWithSlots,
} from "@/data/mock-data";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";
import type {
  Barber,
  BarberGrade,
  Review,
  Service,
  ServiceCategory,
  ShopInfo,
} from "@/types/shop";

function computeNextSlotFallback(slug: string) {
  const days = getUpcomingDaysWithSlots(slug, 3);
  for (const day of days) {
    if (day.slots.length > 0) {
      return {
        date: day.date,
        time: day.slots[0],
        label: `${day.label}, ${day.slots[0]}`,
      };
    }
  }
  return { date: "", time: "", label: "Уточняйте" };
}

export async function getShopInfoFromDb(): Promise<ShopInfo> {
  if (!isDatabaseConfigured()) return SHOP_INFO;
  try {
    const settings = await prisma.shopSettings.findUnique({
      where: { id: "default" },
    });
    if (!settings) return SHOP_INFO;

    const cleanPhone = settings.phone.replace(/[^\d+]/g, "");
    return {
      name: settings.name,
      tagline: settings.tagline,
      phone: settings.phone,
      phoneHref: `tel:${cleanPhone}`,
      address: settings.address,
      metro: settings.metro || SHOP_INFO.metro,
      workHoursText: settings.workHoursText,
      telegramBotUsername: settings.telegramBotUsername,
      telegramUrl: `https://t.me/${settings.telegramBotUsername}`,
      instagramHandle: SHOP_INFO.instagramHandle,
      mapLat: settings.mapLat ?? SHOP_INFO.mapLat,
      mapLng: settings.mapLng ?? SHOP_INFO.mapLng,
      email: settings.email || SHOP_INFO.email,
    };
  } catch {
    return SHOP_INFO;
  }
}

export async function getCategoriesAndServicesFromDb(): Promise<{
  categories: ServiceCategory[];
  services: Service[];
}> {
  if (!isDatabaseConfigured()) {
    return { categories: SERVICE_CATEGORIES, services: SERVICES };
  }
  try {
    const [dbCategories, dbServices] = await Promise.all([
      prisma.serviceCategory.findMany({ orderBy: { sortOrder: "asc" } }),
      prisma.service.findMany({
        where: { isActive: true },
        include: { category: { select: { slug: true } } },
        orderBy: { sortOrder: "asc" },
      }),
    ]);

    if (dbCategories.length === 0 || dbServices.length === 0) {
      return { categories: SERVICE_CATEGORIES, services: SERVICES };
    }

    return {
      categories: dbCategories.map((c) => ({
        id: c.id,
        slug: c.slug,
        name: c.name,
        description: c.description,
      })),
      services: dbServices.map((s) => ({
        id: s.id,
        slug: s.slug,
        categorySlug: s.category.slug,
        name: s.name,
        description: s.description ?? "",
        durationMin: s.durationMin,
        priceRub: s.priceRub,
        isPopular: s.isPopular,
      })),
    };
  } catch {
    return { categories: SERVICE_CATEGORIES, services: SERVICES };
  }
}

export async function getActiveBarbersFromDb(): Promise<Barber[]> {
  if (!isDatabaseConfigured()) return BARBERS.filter((b) => b.isActive);
  try {
    const dbBarbers = await prisma.barber.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
      include: {
        portfolio: { orderBy: { sortOrder: "asc" } },
        services: {
          where: { isActive: true },
          include: { service: { select: { slug: true, priceRub: true, durationMin: true } } },
        },
        reviews: {
          where: { isPublished: true },
          select: { rating: true },
        },
      },
    });

    if (dbBarbers.length === 0) return BARBERS.filter((b) => b.isActive);

    return dbBarbers.map((b) => {
      const reviewsCount = b.reviews.length;
      const rating =
        reviewsCount > 0
          ? Number(
              (
                b.reviews.reduce((sum, r) => sum + r.rating, 0) / reviewsCount
              ).toFixed(2),
            )
          : 5.0;

      return {
        id: b.id,
        slug: b.slug,
        name: b.name,
        grade: b.grade as BarberGrade,
        experienceYears: b.experienceYears,
        bio: b.bio,
        approach: b.approach,
        specializations: b.specializations,
        avatarUrl: b.avatarUrl,
        rating,
        reviewsCount,
        nextAvailableSlot: computeNextSlotFallback(b.slug),
        portfolio: b.portfolio.map((p) => ({
          id: p.id,
          imageUrl: p.imageUrl,
          caption: p.caption ?? "",
          category: p.category,
        })),
        serviceOverrides: b.services
          .filter((bs) => bs.customPriceRub !== null)
          .map((bs) => ({
            serviceSlug: bs.service.slug,
            priceRub: bs.customPriceRub ?? bs.service.priceRub,
            durationMin: bs.customDurationMin ?? undefined,
          })),
        isActive: b.isActive,
      };
    });
  } catch {
    return BARBERS.filter((b) => b.isActive);
  }
}

export async function getBarberDetailFromDb(slug: string): Promise<{
  barber: Barber;
  reviews: Review[];
} | null> {
  if (!isDatabaseConfigured()) {
    const mockBarber = BARBERS.find((b) => b.slug === slug);
    if (!mockBarber) return null;
    return {
      barber: mockBarber,
      reviews: REVIEWS.filter((r) => r.barberSlug === slug),
    };
  }

  try {
    const b = await prisma.barber.findUnique({
      where: { slug },
      include: {
        portfolio: { orderBy: { sortOrder: "asc" } },
        services: {
          where: { isActive: true },
          include: { service: { select: { slug: true, priceRub: true, durationMin: true } } },
        },
        reviews: {
          where: { isPublished: true },
          orderBy: { createdAt: "desc" },
        },
      },
    });

    if (!b || !b.isActive) return null;

    const reviewsCount = b.reviews.length;
    const rating =
      reviewsCount > 0
        ? Number(
            (
              b.reviews.reduce((sum, r) => sum + r.rating, 0) / reviewsCount
            ).toFixed(2),
          )
        : 5.0;

    return {
      barber: {
        id: b.id,
        slug: b.slug,
        name: b.name,
        grade: b.grade as BarberGrade,
        experienceYears: b.experienceYears,
        bio: b.bio,
        approach: b.approach,
        specializations: b.specializations,
        avatarUrl: b.avatarUrl,
        rating,
        reviewsCount,
        nextAvailableSlot: computeNextSlotFallback(b.slug),
        portfolio: b.portfolio.map((p) => ({
          id: p.id,
          imageUrl: p.imageUrl,
          caption: p.caption ?? "",
          category: p.category,
        })),
        serviceOverrides: b.services
          .filter((bs) => bs.customPriceRub !== null)
          .map((bs) => ({
            serviceSlug: bs.service.slug,
            priceRub: bs.customPriceRub ?? bs.service.priceRub,
            durationMin: bs.customDurationMin ?? undefined,
          })),
        isActive: b.isActive,
      },
      reviews: b.reviews.map((r) => ({
        id: r.id,
        barberSlug: b.slug,
        barberName: b.name,
        authorName: r.authorName,
        rating: r.rating,
        comment: r.comment ?? "",
        serviceName: r.serviceName ?? "Визит в барбершоп",
        createdAt: r.createdAt.toISOString().slice(0, 10),
      })),
    };
  } catch {
    const mockBarber = BARBERS.find((b) => b.slug === slug);
    if (!mockBarber) return null;
    return {
      barber: mockBarber,
      reviews: REVIEWS.filter((r) => r.barberSlug === slug),
    };
  }
}

export async function getPublishedReviewsFromDb(limit = 12): Promise<Review[]> {
  if (!isDatabaseConfigured()) return REVIEWS.slice(0, limit);
  try {
    const rows = await prisma.review.findMany({
      where: { isPublished: true },
      orderBy: { createdAt: "desc" },
      take: limit,
      include: {
        barber: { select: { slug: true, name: true } },
      },
    });

    if (rows.length === 0) return REVIEWS.slice(0, limit);

    return rows.map((r) => ({
      id: r.id,
      barberSlug: r.barber.slug,
      barberName: r.barber.name,
      authorName: r.authorName,
      rating: r.rating,
      comment: r.comment ?? "",
      serviceName: r.serviceName ?? "Визит в барбершоп",
      createdAt: r.createdAt.toISOString().slice(0, 10),
    }));
  } catch {
    return REVIEWS.slice(0, limit);
  }
}
