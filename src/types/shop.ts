export type BarberGrade = "JUNIOR" | "BARBER" | "SENIOR" | "TOP" | "BRAND";

export interface BarberPortfolioItem {
  id: string;
  imageUrl: string;
  caption: string;
  category: string;
}

export interface BarberServiceOverride {
  serviceSlug: string;
  priceRub: number;
  durationMin?: number;
}

export interface DaySlots {
  date: string; // YYYY-MM-DD
  label: string; // "Сегодня", "Завтра", "28 дек"
  weekday: string;
  slots: string[]; // ["11:00", "12:30", ...]
}

export interface Barber {
  id: string;
  slug: string;
  name: string;
  grade: BarberGrade;
  experienceYears: number;
  bio: string;
  approach: string;
  specializations: string[];
  avatarUrl: string;
  rating: number;
  reviewsCount: number;
  nextAvailableSlot: {
    date: string;
    time: string;
    label: string;
  };
  portfolio: BarberPortfolioItem[];
  serviceOverrides: BarberServiceOverride[];
  isActive: boolean;
}

export interface ServiceCategory {
  id: string;
  slug: string;
  name: string;
  description: string;
}

export interface Service {
  id: string;
  slug: string;
  categorySlug: string;
  name: string;
  description: string;
  durationMin: number;
  priceRub: number;
  isPopular: boolean;
}

export interface Review {
  id: string;
  barberSlug: string;
  barberName: string;
  authorName: string;
  rating: number;
  comment: string;
  serviceName: string;
  createdAt: string; // YYYY-MM-DD
}

export interface ShopInfo {
  name: string;
  tagline: string;
  phone: string;
  phoneHref: string;
  address: string;
  metro: string;
  workHoursText: string;
  telegramBotUsername: string;
  telegramUrl: string;
  instagramHandle: string;
  mapLat: number;
  mapLng: number;
  email: string;
}
