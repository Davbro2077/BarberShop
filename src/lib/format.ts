import type { BarberGrade } from "@/types/shop";

export function formatPrice(priceRub: number): string {
  return `${priceRub.toLocaleString("ru-RU")} ₽`;
}

export function formatDuration(durationMin: number): string {
  if (durationMin < 60) {
    return `${durationMin} мин`;
  }
  const hours = Math.floor(durationMin / 60);
  const mins = durationMin % 60;
  if (mins === 0) {
    return `${hours} ч`;
  }
  return `${hours} ч ${mins} мин`;
}

const GRADE_LABELS: Record<BarberGrade, string> = {
  JUNIOR: "Junior Barber",
  BARBER: "Barber",
  SENIOR: "Senior Barber",
  TOP: "Top Barber",
  BRAND: "Brand Barber",
};

export function formatGrade(grade: BarberGrade): string {
  return GRADE_LABELS[grade];
}

export function formatExperience(years: number): string {
  const mod10 = years % 10;
  const mod100 = years % 100;
  if (mod10 === 1 && mod100 !== 11) return `${years} год`;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) {
    return `${years} года`;
  }
  return `${years} лет`;
}

export function formatReviewDate(isoDate: string): string {
  const date = new Date(`${isoDate}T12:00:00`);
  return date.toLocaleDateString("ru-RU", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function generateBookingToken(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let token = "";
  for (let i = 0; i < 10; i += 1) {
    token += chars[Math.floor(Math.random() * chars.length)];
  }
  return token;
}
