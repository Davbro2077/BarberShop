import bcrypt from "bcryptjs";
import { PrismaClient, Role } from "@prisma/client";
import {
  BARBERS,
  REVIEWS,
  SERVICE_CATEGORIES,
  SERVICES,
  SHOP_INFO,
} from "../src/data/mock-data";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding NOIR & BLADE database...");

  // 1. Настройки барбершопа
  await prisma.shopSettings.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      name: SHOP_INFO.name,
      tagline: SHOP_INFO.tagline,
      phone: SHOP_INFO.phone,
      address: SHOP_INFO.address,
      metro: SHOP_INFO.metro,
      workHoursText: SHOP_INFO.workHoursText,
      timezone: "Europe/Moscow",
      slotStepMin: 30,
      minCancelLeadMin: 120,
      mapLat: SHOP_INFO.mapLat,
      mapLng: SHOP_INFO.mapLng,
      telegramBotUsername: SHOP_INFO.telegramBotUsername,
      email: SHOP_INFO.email,
    },
  });

  // 2. Администратор (ADMIN)
  const adminPasswordHash = await bcrypt.hash("Admin123!", 10);
  await prisma.user.upsert({
    where: { email: "admin@noirblade.ru" },
    update: {},
    create: {
      email: "admin@noirblade.ru",
      passwordHash: adminPasswordHash,
      role: Role.ADMIN,
      isActive: true,
    },
  });

  // 3. Категории и услуги
  const categoryMap = new Map<string, string>();
  for (let i = 0; i < SERVICE_CATEGORIES.length; i += 1) {
    const cat = SERVICE_CATEGORIES[i];
    const saved = await prisma.serviceCategory.upsert({
      where: { slug: cat.slug },
      update: {
        name: cat.name,
        description: cat.description,
        sortOrder: i,
      },
      create: {
        slug: cat.slug,
        name: cat.name,
        description: cat.description,
        sortOrder: i,
      },
    });
    categoryMap.set(cat.slug, saved.id);
  }

  const serviceMap = new Map<string, string>();
  for (let i = 0; i < SERVICES.length; i += 1) {
    const srv = SERVICES[i];
    const categoryId = categoryMap.get(srv.categorySlug);
    if (!categoryId) continue;

    const saved = await prisma.service.upsert({
      where: { slug: srv.slug },
      update: {
        name: srv.name,
        description: srv.description,
        durationMin: srv.durationMin,
        priceRub: srv.priceRub,
        isPopular: srv.isPopular,
        sortOrder: i,
        categoryId,
      },
      create: {
        slug: srv.slug,
        name: srv.name,
        description: srv.description,
        durationMin: srv.durationMin,
        priceRub: srv.priceRub,
        isPopular: srv.isPopular,
        isActive: true,
        sortOrder: i,
        categoryId,
      },
    });
    serviceMap.set(srv.slug, saved.id);
  }

  // 4. Мастера (BARBER), их портфолио, графики и индивидуальные цены
  const barberPasswordHash = await bcrypt.hash("Barber123!", 10);
  const barberMap = new Map<string, string>();

  for (let i = 0; i < BARBERS.length; i += 1) {
    const b = BARBERS[i];
    const barberEmail = `${b.slug.split("-")[0]}@noirblade.ru`;

    const user = await prisma.user.upsert({
      where: { email: barberEmail },
      update: {},
      create: {
        email: barberEmail,
        passwordHash: barberPasswordHash,
        role: Role.BARBER,
        isActive: true,
      },
    });

    const savedBarber = await prisma.barber.upsert({
      where: { slug: b.slug },
      update: {
        name: b.name,
        grade: b.grade,
        experienceYears: b.experienceYears,
        bio: b.bio,
        approach: b.approach,
        specializations: b.specializations,
        avatarUrl: b.avatarUrl,
        isActive: b.isActive,
        sortOrder: i,
        userId: user.id,
      },
      create: {
        slug: b.slug,
        name: b.name,
        grade: b.grade,
        experienceYears: b.experienceYears,
        bio: b.bio,
        approach: b.approach,
        specializations: b.specializations,
        avatarUrl: b.avatarUrl,
        isActive: b.isActive,
        sortOrder: i,
        userId: user.id,
        telegramLinkToken: `BRB_${b.slug.replace(/[^a-z0-9]/gi, "").toUpperCase()}`,
      },
    });

    barberMap.set(b.slug, savedBarber.id);

    // Портфолио (если ещё не добавлено)
    const existingPortfolio = await prisma.barberPortfolioItem.count({
      where: { barberId: savedBarber.id },
    });
    if (existingPortfolio === 0 && b.portfolio.length > 0) {
      await prisma.barberPortfolioItem.createMany({
        data: b.portfolio.map((item, idx) => ({
          barberId: savedBarber.id,
          imageUrl: item.imageUrl,
          caption: item.caption,
          category: item.category,
          sortOrder: idx,
        })),
      });
    }

    // Индивидуальные цены
    for (const override of b.serviceOverrides) {
      const serviceId = serviceMap.get(override.serviceSlug);
      if (!serviceId) continue;
      await prisma.barberService.upsert({
        where: {
          barberId_serviceId: {
            barberId: savedBarber.id,
            serviceId,
          },
        },
        update: {
          customPriceRub: override.priceRub,
          customDurationMin: override.durationMin ?? null,
        },
        create: {
          barberId: savedBarber.id,
          serviceId,
          customPriceRub: override.priceRub,
          customDurationMin: override.durationMin ?? null,
          isActive: true,
        },
      });
    }

    // Недельный рабочий график (Пн-Сб рабочие, Вс выходной для чётных, Пн выходной для нечётных)
    for (let day = 0; day <= 6; day += 1) {
      const isDayOff = i % 2 === 0 ? day === 0 : day === 1;
      await prisma.workingSchedule.upsert({
        where: {
          barberId_dayOfWeek: {
            barberId: savedBarber.id,
            dayOfWeek: day,
          },
        },
        update: {},
        create: {
          barberId: savedBarber.id,
          dayOfWeek: day,
          isDayOff,
          startTime: day === 6 || day === 0 ? "11:00" : "10:00",
          endTime: day === 6 || day === 0 ? "21:00" : "22:00",
        },
      });
    }
  }

  // 5. Стартовые опубликованные отзывы
  const existingReviews = await prisma.review.count();
  if (existingReviews === 0) {
    for (const rev of REVIEWS) {
      const barberId = barberMap.get(rev.barberSlug);
      if (!barberId) continue;
      await prisma.review.create({
        data: {
          barberId,
          authorName: rev.authorName,
          serviceName: rev.serviceName,
          rating: rev.rating,
          comment: rev.comment,
          isPublished: true,
          createdAt: new Date(`${rev.createdAt}T12:00:00Z`),
        },
      });
    }
  }

  console.log("Seed completed successfully!");
  console.log("Admin login: admin@noirblade.ru / Admin123!");
  console.log("Barber login: artem@noirblade.ru / Barber123!");
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
