import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { BarberCard } from "@/components/public/BarberCard";
import { getActiveBarbersFromDb } from "@/lib/shop-data";

export const metadata: Metadata = {
  title: "Мастера",
  description:
    "Команда барберов NOIR & BLADE: портфолио работ, стаж, грейд, отзывы клиентов и ближайшие свободные слоты.",
};

export default async function BarbersPage() {
  const activeBarbers = await getActiveBarbersFromDb();

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
        <div className="max-w-2xl">
          <span className="text-xs font-semibold uppercase tracking-[0.24em] text-gold">
            Команда мастеров
          </span>
          <h1 className="mt-2 font-serif text-4xl font-semibold text-ivory sm:text-5xl">
            Наши барберы
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-muted sm:text-base">
            Каждый мастер прошёл внутреннюю аттестацию и регулярно повышает
            квалификацию. Выберите барбера по специализации, портфолио или
            ближайшему свободному времени.
          </p>
        </div>

        <Link
          href="/booking"
          className="inline-flex shrink-0 items-center gap-2 rounded-full bg-gold px-6 py-3.5 text-xs font-bold uppercase tracking-wider text-obsidian transition hover:bg-gold-light"
        >
          К любому свободному
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {activeBarbers.map((barber) => (
          <BarberCard key={barber.id} barber={barber} />
        ))}
      </div>
    </div>
  );
}
