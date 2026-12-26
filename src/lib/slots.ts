import {
  BARBERS,
  SERVICES,
  getUpcomingDaysWithSlots,
} from "@/data/mock-data";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";

export interface BusyIntervalMin {
  startMin: number;
  endMin: number;
}

export interface ComputeSlotsParams {
  workStartMin: number;
  workEndMin: number;
  durationMin: number;
  slotStepMin: number;
  busyIntervals: BusyIntervalMin[];
  minStartMin?: number;
}

export function timeStringToMinutes(timeStr: string): number {
  const [h, m] = timeStr.split(":").map(Number);
  return (h || 0) * 60 + (m || 0);
}

export function minutesToTimeString(totalMin: number): string {
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

/**
 * Чистая детерминированная функция расчёта свободных слотов (в минутах от начала дня).
 * Легко покрывается unit-тестами.
 */
export function computeAvailableSlots({
  workStartMin,
  workEndMin,
  durationMin,
  slotStepMin,
  busyIntervals,
  minStartMin = 0,
}: ComputeSlotsParams): string[] {
  if (durationMin <= 0 || slotStepMin <= 0 || workEndMin <= workStartMin) {
    return [];
  }

  const result: string[] = [];
  for (
    let start = workStartMin;
    start + durationMin <= workEndMin;
    start += slotStepMin
  ) {
    if (start < minStartMin) continue;
    const end = start + durationMin;

    const overlaps = busyIntervals.some(
      (busy) => busy.startMin < end && busy.endMin > start,
    );
    if (!overlaps) {
      result.push(minutesToTimeString(start));
    }
  }
  return result;
}

/**
 * Возвращает смещение часового пояса в минутах относительно UTC для указанной даты.
 */
function getTimeZoneOffsetMinutes(date: Date, timeZone: string): number {
  const dtf = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });
  const parts = dtf.formatToParts(date);
  const map: Record<string, string> = {};
  for (const p of parts) {
    if (p.type !== "literal") map[p.type] = p.value;
  }
  const hour = map.hour === "24" ? 0 : Number(map.hour);
  const asUtc = Date.UTC(
    Number(map.year),
    Number(map.month) - 1,
    Number(map.day),
    hour,
    Number(map.minute),
    Number(map.second),
  );
  return Math.round((asUtc - date.getTime()) / 60000);
}

/**
 * Переводит локальные дату ("YYYY-MM-DD") и время ("HH:mm") в часовом поясе магазина в UTC Date.
 */
export function zonedDateTimeToUtc(
  dateStr: string,
  timeStr: string,
  timeZone = "Europe/Moscow",
): Date {
  const [year, month, day] = dateStr.split("-").map(Number);
  const [hour, minute] = timeStr.split(":").map(Number);
  const utcGuess = new Date(Date.UTC(year, month - 1, day, hour, minute, 0));
  const offsetMin = getTimeZoneOffsetMinutes(utcGuess, timeZone);
  return new Date(utcGuess.getTime() - offsetMin * 60000);
}

export function getDateStringInTz(date: Date, timeZone = "Europe/Moscow"): string {
  const dtf = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  return dtf.format(date);
}

export function getMinutesInTz(date: Date, timeZone = "Europe/Moscow"): number {
  const dtf = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
  const formatted = dtf.format(date);
  return timeStringToMinutes(formatted);
}

export interface AvailableSlotItem {
  time: string;
  availableBarberSlugs: string[];
}

export interface SlotsResponse {
  date: string;
  timezone: string;
  slots: AvailableSlotItem[];
}

export async function getAvailableSlotsForDate(params: {
  serviceSlug: string;
  barberSlug: string; // конкретный slug или "any"
  dateStr: string; // YYYY-MM-DD
}): Promise<SlotsResponse> {
  const { serviceSlug, barberSlug, dateStr } = params;

  if (!isDatabaseConfigured()) {
    const days = getUpcomingDaysWithSlots(
      barberSlug === "any" ? "any" : barberSlug,
      14,
    );
    const found = days.find((d) => d.date === dateStr);
    const activeSlugs =
      barberSlug === "any"
        ? BARBERS.filter((b) => b.isActive).map((b) => b.slug)
        : [barberSlug];
    return {
      date: dateStr,
      timezone: "Europe/Moscow",
      slots: (found?.slots ?? []).map((time) => ({
        time,
        availableBarberSlugs: activeSlugs,
      })),
    };
  }

  const [settings, service] = await Promise.all([
    prisma.shopSettings.findUnique({ where: { id: "default" } }),
    prisma.service.findUnique({ where: { slug: serviceSlug } }),
  ]);

  const timezone = settings?.timezone ?? "Europe/Moscow";
  const slotStepMin = settings?.slotStepMin ?? 30;
  const fallbackService = SERVICES.find((s) => s.slug === serviceSlug);
  const baseDurationMin =
    service?.durationMin ?? fallbackService?.durationMin ?? 60;

  const dayStartUtc = zonedDateTimeToUtc(dateStr, "00:00", timezone);
  const dayEndUtc = zonedDateTimeToUtc(dateStr, "23:59", timezone);
  const dayOfWeek = new Date(`${dateStr}T12:00:00Z`).getUTCDay();

  const now = new Date();
  const todayInTz = getDateStringInTz(now, timezone);
  const minStartMin =
    dateStr === todayInTz ? getMinutesInTz(now, timezone) + 15 : 0;
  if (dateStr < todayInTz) {
    return { date: dateStr, timezone, slots: [] };
  }

  const barbers = await prisma.barber.findMany({
    where: {
      isActive: true,
      ...(barberSlug !== "any" ? { slug: barberSlug } : {}),
    },
    include: {
      schedules: { where: { dayOfWeek } },
      services: service ? { where: { serviceId: service.id } } : false,
      timeBlocks: {
        where: {
          startAt: { lt: dayEndUtc },
          endAt: { gt: dayStartUtc },
        },
      },
      bookings: {
        where: {
          status: { in: ["PENDING", "CONFIRMED", "COMPLETED"] },
          startAt: { lt: dayEndUtc },
          endAt: { gt: dayStartUtc },
        },
      },
    },
  });

  const slotToBarbers = new Map<string, string[]>();

  for (const barber of barbers) {
    const schedule = barber.schedules[0];
    if (!schedule || schedule.isDayOff) continue;

    const barberService = Array.isArray(barber.services)
      ? barber.services[0]
      : undefined;
    if (barberService && !barberService.isActive) continue;

    const durationMin = barberService?.customDurationMin ?? baseDurationMin;
    const workStartMin = timeStringToMinutes(schedule.startTime);
    const workEndMin = timeStringToMinutes(schedule.endTime);

    const busyIntervals: BusyIntervalMin[] = [];

    for (const tb of barber.timeBlocks) {
      busyIntervals.push({
        startMin:
          tb.startAt < dayStartUtc ? 0 : getMinutesInTz(tb.startAt, timezone),
        endMin:
          tb.endAt > dayEndUtc ? 24 * 60 : getMinutesInTz(tb.endAt, timezone),
      });
    }

    for (const bk of barber.bookings) {
      busyIntervals.push({
        startMin:
          bk.startAt < dayStartUtc ? 0 : getMinutesInTz(bk.startAt, timezone),
        endMin:
          bk.endAt > dayEndUtc ? 24 * 60 : getMinutesInTz(bk.endAt, timezone),
      });
    }

    const freeTimes = computeAvailableSlots({
      workStartMin,
      workEndMin,
      durationMin,
      slotStepMin,
      busyIntervals,
      minStartMin,
    });

    for (const time of freeTimes) {
      const list = slotToBarbers.get(time) ?? [];
      list.push(barber.slug);
      slotToBarbers.set(time, list);
    }
  }

  const slots: AvailableSlotItem[] = Array.from(slotToBarbers.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([time, availableBarberSlugs]) => ({ time, availableBarberSlugs }));

  return { date: dateStr, timezone, slots };
}
