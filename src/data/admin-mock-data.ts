export type BookingStatus =
  | "PENDING"
  | "CONFIRMED"
  | "COMPLETED"
  | "CANCELLED"
  | "NO_SHOW";

export type BookingSource = "SITE" | "TELEGRAM" | "ADMIN";

export interface MockBooking {
  id: string;
  code: string;
  barberSlug: string;
  barberName: string;
  serviceSlug: string;
  serviceName: string;
  clientName: string;
  clientPhone: string;
  clientTelegram?: string;
  date: string; // YYYY-MM-DD
  dateLabel: string;
  time: string; // HH:mm
  endTime: string;
  durationMin: number;
  priceRub: number;
  status: BookingStatus;
  source: BookingSource;
  comment?: string;
  hasReview?: boolean;
}

export interface MockClient {
  id: string;
  name: string;
  phone: string;
  telegramUsername?: string;
  telegramLinked: boolean;
  visitsCount: number;
  totalSpentRub: number;
  lastVisit: string;
  favoriteBarber: string;
  notes?: string;
}

export interface MockWorkingDay {
  dayOfWeek: number; // 1=Пн..0=Вс
  label: string;
  isDayOff: boolean;
  startTime: string;
  endTime: string;
}

export interface MockTimeBlock {
  id: string;
  barberSlug: string;
  barberName: string;
  date: string;
  startTime: string;
  endTime: string;
  reason: string;
}

export const BOOKING_STATUS_META: Record<
  BookingStatus,
  { label: string; badgeClass: string }
> = {
  PENDING: {
    label: "Ожидает",
    badgeClass: "border-amber-500/35 bg-amber-500/15 text-amber-300",
  },
  CONFIRMED: {
    label: "Подтверждена",
    badgeClass: "border-emerald-500/35 bg-emerald-500/15 text-emerald-300",
  },
  COMPLETED: {
    label: "Завершена",
    badgeClass: "border-sky-500/35 bg-sky-500/15 text-sky-300",
  },
  CANCELLED: {
    label: "Отменена",
    badgeClass: "border-red-500/35 bg-red-500/15 text-red-300",
  },
  NO_SHOW: {
    label: "Неявка",
    badgeClass: "border-zinc-500/35 bg-zinc-500/15 text-zinc-300",
  },
};

export const BOOKING_SOURCE_LABELS: Record<BookingSource, string> = {
  SITE: "Сайт",
  TELEGRAM: "Telegram",
  ADMIN: "Админ",
};

export const INITIAL_BOOKINGS: MockBooking[] = [
  {
    id: "bk-1",
    code: "NB-4821",
    barberSlug: "artem-volkov",
    barberName: "Артём Волков",
    serviceSlug: "haircut-and-beard",
    serviceName: "Стрижка + борода",
    clientName: "Александр Ковалёв",
    clientPhone: "+7 (916) 442-18-90",
    clientTelegram: "@alex_kovalev",
    date: "2026-12-26",
    dateLabel: "Сегодня",
    time: "11:00",
    endTime: "12:30",
    durationMin: 90,
    priceRub: 4600,
    status: "COMPLETED",
    source: "TELEGRAM",
    comment: "Обычная длина сверху, борода короче",
    hasReview: false,
  },
  {
    id: "bk-2",
    code: "NB-4822",
    barberSlug: "artem-volkov",
    barberName: "Артём Волков",
    serviceSlug: "mens-haircut",
    serviceName: "Мужская стрижка",
    clientName: "Денис Морозов",
    clientPhone: "+7 (903) 711-09-34",
    clientTelegram: "@dmorozov",
    date: "2026-12-26",
    dateLabel: "Сегодня",
    time: "14:00",
    endTime: "15:00",
    durationMin: 60,
    priceRub: 3200,
    status: "CONFIRMED",
    source: "SITE",
  },
  {
    id: "bk-3",
    code: "NB-4823",
    barberSlug: "maxim-sokolov",
    barberName: "Максим Соколов",
    serviceSlug: "skin-fade",
    serviceName: "Фейд / Кроп",
    clientName: "Игорь Волгин",
    clientPhone: "+7 (925) 318-62-11",
    clientTelegram: "@ivolgin",
    date: "2026-12-26",
    dateLabel: "Сегодня",
    time: "12:00",
    endTime: "13:00",
    durationMin: 60,
    priceRub: 3000,
    status: "CONFIRMED",
    source: "TELEGRAM",
  },
  {
    id: "bk-4",
    code: "NB-4824",
    barberSlug: "dmitry-korshunov",
    barberName: "Дмитрий Коршунов",
    serviceSlug: "long-haircut",
    serviceName: "Удлинённая стрижка",
    clientName: "Роман Савин",
    clientPhone: "+7 (985) 204-77-15",
    date: "2026-12-26",
    dateLabel: "Сегодня",
    time: "15:00",
    endTime: "16:15",
    durationMin: 75,
    priceRub: 2900,
    status: "PENDING",
    source: "SITE",
    comment: "Просьба сохранить длину на затылке",
  },
  {
    id: "bk-5",
    code: "NB-4825",
    barberSlug: "timur-aliev",
    barberName: "Тимур Алиев",
    serviceSlug: "beard-modeling",
    serviceName: "Моделирование бороды",
    clientName: "Владислав Никитин",
    clientPhone: "+7 (915) 609-44-28",
    clientTelegram: "@vnikitin",
    date: "2026-12-26",
    dateLabel: "Сегодня",
    time: "13:00",
    endTime: "13:45",
    durationMin: 45,
    priceRub: 1700,
    status: "CONFIRMED",
    source: "ADMIN",
  },
  {
    id: "bk-6",
    code: "NB-4826",
    barberSlug: "artem-volkov",
    barberName: "Артём Волков",
    serviceSlug: "executive-ritual",
    serviceName: "Полный ритуал NOIR",
    clientName: "Кирилл Поляков",
    clientPhone: "+7 (905) 881-20-04",
    clientTelegram: "@kpolyakov",
    date: "2026-12-26",
    dateLabel: "Сегодня",
    time: "16:00",
    endTime: "18:00",
    durationMin: 120,
    priceRub: 6000,
    status: "PENDING",
    source: "TELEGRAM",
  },
  {
    id: "bk-7",
    code: "NB-4827",
    barberSlug: "maxim-sokolov",
    barberName: "Максим Соколов",
    serviceSlug: "royal-shave",
    serviceName: "Королевское бритьё",
    clientName: "Егор Лазарев",
    clientPhone: "+7 (926) 519-03-88",
    date: "2026-12-26",
    dateLabel: "Сегодня",
    time: "16:00",
    endTime: "16:45",
    durationMin: 45,
    priceRub: 2000,
    status: "CONFIRMED",
    source: "SITE",
  },
  {
    id: "bk-8",
    code: "NB-4828",
    barberSlug: "timur-aliev",
    barberName: "Тимур Алиев",
    serviceSlug: "haircut-and-beard",
    serviceName: "Стрижка + борода",
    clientName: "Станислав Громов",
    clientPhone: "+7 (916) 900-12-45",
    clientTelegram: "@sgromov",
    date: "2026-12-27",
    dateLabel: "Завтра",
    time: "12:00",
    endTime: "13:30",
    durationMin: 90,
    priceRub: 3500,
    status: "CONFIRMED",
    source: "TELEGRAM",
  },
];

export const INITIAL_CLIENTS: MockClient[] = [
  {
    id: "cl-1",
    name: "Александр Ковалёв",
    phone: "+7 (916) 442-18-90",
    telegramUsername: "@alex_kovalev",
    telegramLinked: true,
    visitsCount: 14,
    totalSpentRub: 61200,
    lastVisit: "2026-12-26",
    favoriteBarber: "Артём Волков",
    notes: "Предпочитает двойной эспрессо без сахара",
  },
  {
    id: "cl-2",
    name: "Денис Морозов",
    phone: "+7 (903) 711-09-34",
    telegramUsername: "@dmorozov",
    telegramLinked: true,
    visitsCount: 8,
    totalSpentRub: 27400,
    lastVisit: "2026-12-26",
    favoriteBarber: "Артём Волков",
  },
  {
    id: "cl-3",
    name: "Игорь Волгин",
    phone: "+7 (925) 318-62-11",
    telegramUsername: "@ivolgin",
    telegramLinked: true,
    visitsCount: 6,
    totalSpentRub: 18600,
    lastVisit: "2026-12-18",
    favoriteBarber: "Максим Соколов",
    notes: "Любит ультракороткий фейд с нуля",
  },
  {
    id: "cl-4",
    name: "Роман Савин",
    phone: "+7 (985) 204-77-15",
    telegramLinked: false,
    visitsCount: 3,
    totalSpentRub: 8700,
    lastVisit: "2026-12-15",
    favoriteBarber: "Дмитрий Коршунов",
  },
  {
    id: "cl-5",
    name: "Владислав Никитин",
    phone: "+7 (915) 609-44-28",
    telegramUsername: "@vnikitin",
    telegramLinked: true,
    visitsCount: 5,
    totalSpentRub: 14500,
    lastVisit: "2026-12-10",
    favoriteBarber: "Тимур Алиев",
  },
];

export const DEFAULT_WEEK_SCHEDULE: MockWorkingDay[] = [
  { dayOfWeek: 1, label: "Понедельник", isDayOff: false, startTime: "10:00", endTime: "21:00" },
  { dayOfWeek: 2, label: "Вторник", isDayOff: false, startTime: "10:00", endTime: "21:00" },
  { dayOfWeek: 3, label: "Среда", isDayOff: false, startTime: "10:00", endTime: "22:00" },
  { dayOfWeek: 4, label: "Четверг", isDayOff: false, startTime: "10:00", endTime: "22:00" },
  { dayOfWeek: 5, label: "Пятница", isDayOff: false, startTime: "10:00", endTime: "22:00" },
  { dayOfWeek: 6, label: "Суббота", isDayOff: false, startTime: "11:00", endTime: "21:00" },
  { dayOfWeek: 0, label: "Воскресенье", isDayOff: true, startTime: "11:00", endTime: "20:00" },
];

export const INITIAL_TIME_BLOCKS: MockTimeBlock[] = [
  {
    id: "tb-1",
    barberSlug: "artem-volkov",
    barberName: "Артём Волков",
    date: "2026-12-26",
    startTime: "13:00",
    endTime: "14:00",
    reason: "Обеденный перерыв",
  },
  {
    id: "tb-2",
    barberSlug: "maxim-sokolov",
    barberName: "Максим Соколов",
    date: "2026-12-26",
    startTime: "14:30",
    endTime: "15:30",
    reason: "Перерыв / съёмка портфолио",
  },
];
