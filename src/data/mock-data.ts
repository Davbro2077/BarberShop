import type {
  Barber,
  DaySlots,
  Review,
  Service,
  ServiceCategory,
  ShopInfo,
} from "@/types/shop";

export const SHOP_INFO: ShopInfo = {
  name: "NOIR & BLADE",
  tagline: "Мужской барбершоп и культура точного кроя",
  phone: "+7 (495) 984-21-70",
  phoneHref: "tel:+74959842170",
  address: "г. Москва, ул. Малая Бронная, д. 24, стр. 1",
  metro: "м. Тверская / Маяковская — 6 минут пешком",
  workHoursText: "Ежедневно, 10:00 — 22:00",
  telegramBotUsername:
    process.env.NEXT_PUBLIC_TELEGRAM_BOT_USERNAME || "noir_blade_barber_bot",
  telegramUrl: `https://t.me/${
    process.env.NEXT_PUBLIC_TELEGRAM_BOT_USERNAME || "noir_blade_barber_bot"
  }`,
  instagramHandle: "@noirandblade.msk",
  mapLat: 55.7632,
  mapLng: 37.5945,
  email: "hello@noirblade.ru",
};

export const SERVICE_CATEGORIES: ServiceCategory[] = [
  {
    id: "cat-haircuts",
    slug: "haircuts",
    name: "Стрижки",
    description: "Классика, текстурные формы и безупречный фейд с укладкой.",
  },
  {
    id: "cat-beard",
    slug: "beard",
    name: "Борода и бритьё",
    description: "Архитектура бороды, контуры опасной бритвой и горячие полотенца.",
  },
  {
    id: "cat-complex",
    slug: "complex",
    name: "Комплексы",
    description: "Полный уход за один визит по выгодной стоимости.",
  },
  {
    id: "cat-care",
    slug: "care",
    name: "Уход и стайлинг",
    description: "Камуфляж седины, уход за кожей лица и восковая коррекция.",
  },
];

export const SERVICES: Service[] = [
  {
    id: "srv-1",
    slug: "mens-haircut",
    categorySlug: "haircuts",
    name: "Мужская стрижка",
    description:
      "Индивидуальный подбор формы по типу лица, мытьё головы до и после, укладка премиальной косметикой.",
    durationMin: 60,
    priceRub: 2400,
    isPopular: true,
  },
  {
    id: "srv-2",
    slug: "skin-fade",
    categorySlug: "haircuts",
    name: "Фейд / Кроп",
    description:
      "Плавный переход от нуля шейвером, чёткая текстура в топ-зоне и финишный стайлинг.",
    durationMin: 60,
    priceRub: 2600,
    isPopular: true,
  },
  {
    id: "srv-3",
    slug: "machine-cut",
    categorySlug: "haircuts",
    name: "Стрижка машинкой",
    description:
      "Лаконичная короткая форма одной или двумя насадками с окантовкой и мытьём головы.",
    durationMin: 30,
    priceRub: 1500,
    isPopular: false,
  },
  {
    id: "srv-4",
    slug: "long-haircut",
    categorySlug: "haircuts",
    name: "Удлинённая стрижка",
    description:
      "Работа исключительно ножницами для сохранения естественной динамики и объёма волос.",
    durationMin: 75,
    priceRub: 2900,
    isPopular: false,
  },
  {
    id: "srv-5",
    slug: "beard-modeling",
    categorySlug: "beard",
    name: "Моделирование бороды",
    description:
      "Построение геометрии, распаривание горячим полотенцем, чёткий контур шаветкой и масло.",
    durationMin: 45,
    priceRub: 1700,
    isPopular: true,
  },
  {
    id: "srv-6",
    slug: "royal-shave",
    categorySlug: "beard",
    name: "Королевское бритьё",
    description:
      "Классический ритуал опасной бритвой в два прохода, аромакомпрессы и успокаивающий бальзам.",
    durationMin: 45,
    priceRub: 2000,
    isPopular: false,
  },
  {
    id: "srv-7",
    slug: "haircut-and-beard",
    categorySlug: "complex",
    name: "Стрижка + борода",
    description:
      "Главный комплекс NOIR & BLADE: полная мужская стрижка и моделирование бороды с распариванием.",
    durationMin: 90,
    priceRub: 3700,
    isPopular: true,
  },
  {
    id: "srv-8",
    slug: "executive-ritual",
    categorySlug: "complex",
    name: "Полный ритуал NOIR",
    description:
      "Стрижка, моделирование бороды, чёрная маска для лица, восковая коррекция и массаж головы.",
    durationMin: 120,
    priceRub: 5200,
    isPopular: true,
  },
  {
    id: "srv-9",
    slug: "father-and-son",
    categorySlug: "complex",
    name: "Отец + сын",
    description:
      "Совместный визит для двоих в соседних креслах с напитками и атмосферой клуба.",
    durationMin: 90,
    priceRub: 3900,
    isPopular: false,
  },
  {
    id: "srv-10",
    slug: "grey-camouflage",
    categorySlug: "care",
    name: "Камуфляж седины",
    description:
      "Деликатное тонирование без эффекта отросших корней за 15 минут. Естественный тон.",
    durationMin: 30,
    priceRub: 1600,
    isPopular: true,
  },
  {
    id: "srv-11",
    slug: "black-mask",
    categorySlug: "care",
    name: "Уход за лицом Black Mask",
    description:
      "Распаривание, очищающая угольная маска и тонизирующая сыворотка после процедуры.",
    durationMin: 30,
    priceRub: 1300,
    isPopular: false,
  },
  {
    id: "srv-12",
    slug: "wax-correction",
    categorySlug: "care",
    name: "Восковая коррекция (3 зоны)",
    description:
      "Быстрое и комфортное удаление нежелательных волос горячим плёночным воском.",
    durationMin: 20,
    priceRub: 900,
    isPopular: false,
  },
];

export const BARBERS: Barber[] = [
  {
    id: "brb-1",
    slug: "artem-volkov",
    name: "Артём Волков",
    grade: "BRAND",
    experienceYears: 9,
    bio: "Арт-директор и основатель школы кроя NOIR & BLADE. Обучался в Лондоне и Милане, специализируется на точной классике и сложных текстурных формах, которые держат силуэт даже через месяц после визита.",
    approach:
      "Я не стригу по шаблону — сначала изучаю рост волос, костную структуру и ваш привычный стиль жизни. Хорошая стрижка должна укладываться за 2 минуты утром без усилий.",
    specializations: [
      "Классический крой",
      "Сложный Skin Fade",
      "Удлинённые формы",
      "Архитектура бороды",
    ],
    avatarUrl:
      "https://images.unsplash.com/photo-1621605815971-fbc98d665033?auto=format&fit=crop&w=900&q=80",
    rating: 4.98,
    reviewsCount: 142,
    nextAvailableSlot: {
      date: "2026-12-26",
      time: "18:30",
      label: "Сегодня, 18:30",
    },
    portfolio: [
      {
        id: "p-1",
        imageUrl:
          "https://images.unsplash.com/photo-1599351431202-1e0f0137899a?auto=format&fit=crop&w=1000&q=80",
        caption: "Низкий фейд и текстурный сайд-парт",
        category: "Фейд",
      },
      {
        id: "p-2",
        imageUrl:
          "https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=1000&q=80",
        caption: "Классическая стрижка ножницами + борода",
        category: "Комплекс",
      },
      {
        id: "p-3",
        imageUrl:
          "https://images.unsplash.com/photo-1622286342621-4bd786c2447c?auto=format&fit=crop&w=1000&q=80",
        caption: "Чёткая геометрия бороды и контур шаветкой",
        category: "Борода",
      },
      {
        id: "p-4",
        imageUrl:
          "https://images.unsplash.com/photo-1585747860715-2ba37e788b70?auto=format&fit=crop&w=1000&q=80",
        caption: "Атмосфера и финишный стайлинг",
        category: "Стайлинг",
      },
    ],
    serviceOverrides: [
      { serviceSlug: "mens-haircut", priceRub: 3200 },
      { serviceSlug: "skin-fade", priceRub: 3400 },
      { serviceSlug: "long-haircut", priceRub: 3600 },
      { serviceSlug: "beard-modeling", priceRub: 2100 },
      { serviceSlug: "haircut-and-beard", priceRub: 4600 },
      { serviceSlug: "executive-ritual", priceRub: 6000 },
    ],
    isActive: true,
  },
  {
    id: "brb-2",
    slug: "maxim-sokolov",
    name: "Максим Соколов",
    grade: "TOP",
    experienceYears: 7,
    bio: "Топ-барбер с фокусом на ультрачистые переходы, кроп и современные короткие силуэты. Победитель Russian Barber Week в номинации Fast Fade.",
    approach:
      "Люблю математическую точность в переходах и чистые линии. На каждом визите подробно объясняю, какие средства реально подходят вашим волосам, а на чём можно не переплачивать.",
    specializations: [
      "Текстурный Crop",
      "Mid & High Fade",
      "Королевское бритьё",
      "Камуфляж седины",
    ],
    avatarUrl:
      "https://images.unsplash.com/photo-1567894340315-735d7c361db0?auto=format&fit=crop&w=900&q=80",
    rating: 4.95,
    reviewsCount: 118,
    nextAvailableSlot: {
      date: "2026-12-26",
      time: "19:00",
      label: "Сегодня, 19:00",
    },
    portfolio: [
      {
        id: "p-5",
        imageUrl:
          "https://images.unsplash.com/photo-1605497788044-5a32c7078486?auto=format&fit=crop&w=1000&q=80",
        caption: "Плотный кроп с высоким переходом",
        category: "Фейд",
      },
      {
        id: "p-6",
        imageUrl:
          "https://images.unsplash.com/photo-1593702288056-7927b442d0fa?auto=format&fit=crop&w=1000&q=80",
        caption: "Королевское бритьё и горячее полотенце",
        category: "Бритьё",
      },
      {
        id: "p-7",
        imageUrl:
          "https://images.unsplash.com/photo-1517832606299-7ae9b720a186?auto=format&fit=crop&w=1000&q=80",
        caption: "Естественная форма бороды",
        category: "Борода",
      },
      {
        id: "p-8",
        imageUrl:
          "https://images.unsplash.com/photo-1534297635766-a262cdcb8ee4?auto=format&fit=crop&w=1000&q=80",
        caption: "Точный контур висков и шеи",
        category: "Стрижка",
      },
    ],
    serviceOverrides: [
      { serviceSlug: "mens-haircut", priceRub: 2800 },
      { serviceSlug: "skin-fade", priceRub: 3000 },
      { serviceSlug: "beard-modeling", priceRub: 1900 },
      { serviceSlug: "haircut-and-beard", priceRub: 4200 },
    ],
    isActive: true,
  },
  {
    id: "brb-3",
    slug: "dmitry-korshunov",
    name: "Дмитрий Коршунов",
    grade: "SENIOR",
    experienceYears: 5,
    bio: "Мастер по удлинённым мужским стрижкам и естественной бороде. Помогает отрастить длину без неловкого промежуточного этапа.",
    approach:
      "В работе ценю спокойный диалог и внимание к мелочам: правильная сушка, мягкая тушёвка и комфортное бритьё без раздражения кожи.",
    specializations: [
      "Удлинённые стрижки",
      "Работа ножницами",
      "Естественная борода",
      "Стайлинг",
    ],
    avatarUrl:
      "https://images.unsplash.com/photo-1582095133179-bfd08e2fc6b3?auto=format&fit=crop&w=900&q=80",
    rating: 4.91,
    reviewsCount: 84,
    nextAvailableSlot: {
      date: "2026-12-27",
      time: "11:00",
      label: "Завтра, 11:00",
    },
    portfolio: [
      {
        id: "p-9",
        imageUrl:
          "https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=1000&q=80",
        caption: "Средняя длина с естественным объёмом",
        category: "Ножницы",
      },
      {
        id: "p-10",
        imageUrl:
          "https://images.unsplash.com/photo-1622286342621-4bd786c2447c?auto=format&fit=crop&w=1000&q=80",
        caption: "Мягкая коррекция бороды",
        category: "Борода",
      },
      {
        id: "p-11",
        imageUrl:
          "https://images.unsplash.com/photo-1599351431202-1e0f0137899a?auto=format&fit=crop&w=1000&q=80",
        caption: "Классика бизнес-формата",
        category: "Классика",
      },
    ],
    serviceOverrides: [],
    isActive: true,
  },
  {
    id: "brb-4",
    slug: "timur-aliev",
    name: "Тимур Алиев",
    grade: "BARBER",
    experienceYears: 4,
    bio: "Энергичный мастер современных городских стрижек и чёткого бритья. Идеально работает с густыми и жёсткими волосами.",
    approach:
      "Чистый силуэт, ровные виски и лёгкость в общении. Всегда укладываемся точно в тайминг — ценю время каждого гостя.",
    specializations: [
      "Taper Fade",
      "Жёсткие волосы",
      "Окантовка бороды",
      "Комплексный уход",
    ],
    avatarUrl:
      "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=900&q=80",
    rating: 4.89,
    reviewsCount: 63,
    nextAvailableSlot: {
      date: "2026-12-26",
      time: "20:00",
      label: "Сегодня, 20:00",
    },
    portfolio: [
      {
        id: "p-12",
        imageUrl:
          "https://images.unsplash.com/photo-1605497788044-5a32c7078486?auto=format&fit=crop&w=1000&q=80",
        caption: "Taper Fade на жёстких волосах",
        category: "Фейд",
      },
      {
        id: "p-13",
        imageUrl:
          "https://images.unsplash.com/photo-1534297635766-a262cdcb8ee4?auto=format&fit=crop&w=1000&q=80",
        caption: "Чистая окантовка и стайлинг матовой глиной",
        category: "Стрижка",
      },
      {
        id: "p-14",
        imageUrl:
          "https://images.unsplash.com/photo-1585747860715-2ba37e788b70?auto=format&fit=crop&w=1000&q=80",
        caption: "Комплексный уход и борода",
        category: "Комплекс",
      },
    ],
    serviceOverrides: [
      { serviceSlug: "mens-haircut", priceRub: 2200 },
      { serviceSlug: "haircut-and-beard", priceRub: 3500 },
    ],
    isActive: true,
  },
];

export const REVIEWS: Review[] = [
  {
    id: "rev-1",
    barberSlug: "artem-volkov",
    barberName: "Артём Волков",
    authorName: "Александр К.",
    rating: 5,
    comment:
      "Хожу к Артёму уже второй год. Стрижка держит форму даже через 4 недели, а атмосфера в NOIR & BLADE — отдельный вид отдыха после рабочей недели.",
    serviceName: "Стрижка + борода",
    createdAt: "2026-12-20",
  },
  {
    id: "rev-2",
    barberSlug: "maxim-sokolov",
    barberName: "Максим Соколов",
    authorName: "Игорь В.",
    rating: 5,
    comment:
      "Лучший скин-фейд, который мне делали в Москве. Максим сразу понял, какая форма подойдёт, и подсказал крутую матовую пасту. Запись через Telegram очень удобная.",
    serviceName: "Фейд / Кроп",
    createdAt: "2026-12-18",
  },
  {
    id: "rev-3",
    barberSlug: "dmitry-korshunov",
    barberName: "Дмитрий Коршунов",
    authorName: "Роман С.",
    rating: 5,
    comment:
      "Отращивал волосы полгода, боялся испортить длину. Дмитрий ювелирно убрал лишний объём ножницами, всё ложится само.",
    serviceName: "Удлинённая стрижка",
    createdAt: "2026-12-15",
  },
  {
    id: "rev-4",
    barberSlug: "artem-volkov",
    barberName: "Артём Волков",
    authorName: "Денис М.",
    rating: 5,
    comment:
      "Брал полный ритуал NOIR перед важной встречей. Горячие полотенца, идеальный контур бороды, отличный эспрессо. Стоит каждого рубля.",
    serviceName: "Полный ритуал NOIR",
    createdAt: "2026-12-12",
  },
  {
    id: "rev-5",
    barberSlug: "timur-aliev",
    barberName: "Тимур Алиев",
    authorName: "Владислав Н.",
    rating: 5,
    comment:
      "У меня очень жёсткие волосы, многие мастера с ними не справляются. Тимур сделал чистый Taper Fade за 50 минут, всё чётко и без спешки.",
    serviceName: "Мужская стрижка",
    createdAt: "2026-12-10",
  },
  {
    id: "rev-6",
    barberSlug: "maxim-sokolov",
    barberName: "Максим Соколов",
    authorName: "Кирилл П.",
    rating: 5,
    comment:
      "Попробовал королевское бритьё — никакого раздражения, кожа идеальная. Плюс пришло напоминание в Telegram за сутки, удобно перенёс время в один клик.",
    serviceName: "Королевское бритьё",
    createdAt: "2026-12-08",
  },
  {
    id: "rev-7",
    barberSlug: "dmitry-korshunov",
    barberName: "Дмитрий Коршунов",
    authorName: "Егор Л.",
    rating: 4,
    comment:
      "Отличная работа с бородой, спокойная музыка и классный интерьер. Записываться лучше заранее, на выходные слоты быстро разбирают.",
    serviceName: "Моделирование бороды",
    createdAt: "2026-12-05",
  },
  {
    id: "rev-8",
    barberSlug: "timur-aliev",
    barberName: "Тимур Алиев",
    authorName: "Станислав Г.",
    rating: 5,
    comment:
      "Пришёл впервые по рекомендации друга. Всё на высшем уровне: чистота, сервис, результат. Уже записался на следующий месяц.",
    serviceName: "Стрижка + борода",
    createdAt: "2026-12-02",
  },
];

export const ADVANTAGES = [
  {
    title: "Точная архитектура стрижки",
    description:
      "Подбираем форму под костную структуру и рост волос — причёска остаётся опрятной 3–4 недели.",
  },
  {
    title: "Медицинская стерильность",
    description:
      "Трёхэтапная обработка инструментов, крафт-пакеты и одноразовые лезвия вскрываются при вас.",
  },
  {
    title: "Клубная атмосфера",
    description:
      "Спешелти-эспрессо, выдержанный виски или крафтовая кола, приглушённый свет и винил без суеты.",
  },
  {
    title: "Умная запись и Telegram",
    description:
      "Запись за 30 секунд на сайте или в Mini App, напоминания за 24ч и 1ч, перенос визита в два клика.",
  },
];

export function getPopularServices(): Service[] {
  return SERVICES.filter((s) => s.isPopular);
}

export function getBarberBySlug(slug: string): Barber | undefined {
  return BARBERS.find((b) => b.slug === slug);
}

export function getServiceBySlug(slug: string): Service | undefined {
  return SERVICES.find((s) => s.slug === slug);
}

export function getEffectiveServiceForBarber(
  service: Service,
  barber?: Barber | null,
): { priceRub: number; durationMin: number } {
  if (!barber) {
    return { priceRub: service.priceRub, durationMin: service.durationMin };
  }
  const override = barber.serviceOverrides.find(
    (o) => o.serviceSlug === service.slug,
  );
  return {
    priceRub: override?.priceRub ?? service.priceRub,
    durationMin: override?.durationMin ?? service.durationMin,
  };
}

export function getReviewsForBarber(barberSlug: string): Review[] {
  return REVIEWS.filter((r) => r.barberSlug === barberSlug);
}

const WEEKDAYS_SHORT = ["Вс", "Пн", "Вт", "Ср", "Чт", "Пт", "Сб"];
const MONTHS_SHORT = [
  "янв",
  "фев",
  "мар",
  "апр",
  "май",
  "июн",
  "июл",
  "авг",
  "сен",
  "окт",
  "ноя",
  "дек",
];

/**
 * Генерирует детерминированный набор свободных слотов на ближайшие N дней для UI-демо (Шаг 1).
 * В Шаге 5 будет заменён на реальный GET /api/slots из PostgreSQL.
 */
export function getUpcomingDaysWithSlots(
  barberSlug: string | "any",
  daysCount = 7,
): DaySlots[] {
  const baseDate = new Date();
  baseDate.setHours(12, 0, 0, 0);

  const seedOffset =
    barberSlug === "any"
      ? 0
      : barberSlug.split("").reduce((acc, ch) => acc + ch.charCodeAt(0), 0) % 5;

  const allTimeSlots = [
    "10:00",
    "11:00",
    "12:00",
    "13:00",
    "14:30",
    "16:00",
    "17:30",
    "18:30",
    "19:30",
    "20:30",
  ];

  const days: DaySlots[] = [];

  for (let i = 0; i < daysCount; i += 1) {
    const d = new Date(baseDate);
    d.setDate(baseDate.getDate() + i);

    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    const dateStr = `${yyyy}-${mm}-${dd}`;

    const label =
      i === 0
        ? "Сегодня"
        : i === 1
          ? "Завтра"
          : `${d.getDate()} ${MONTHS_SHORT[d.getMonth()]}`;
    const weekday = WEEKDAYS_SHORT[d.getDay()];

    // Для каждого дня и мастера оставляем реалистичный набор доступных слотов
    const filtered = allTimeSlots.filter((_, idx) => {
      if (i === 0 && idx < 4) return false; // Первая половина сегодняшнего дня уже прошла/занята
      if (barberSlug === "any") return true;
      return (idx + i + seedOffset) % 3 !== 0;
    });

    days.push({
      date: dateStr,
      label,
      weekday,
      slots: filtered,
    });
  }

  return days;
}
