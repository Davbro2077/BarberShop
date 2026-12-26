import Link from "next/link";
import { ArrowUpRight, CalendarClock, Star } from "lucide-react";
import { formatExperience, formatGrade } from "@/lib/format";
import type { Barber } from "@/types/shop";

interface BarberCardProps {
  barber: Barber;
}

export function BarberCard({ barber }: BarberCardProps) {
  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-charcoal transition duration-300 hover:border-gold/45">
      <Link
        href={`/barbers/${barber.slug}`}
        className="relative block aspect-[4/4.4] overflow-hidden bg-graphite"
      >
        <img
          src={barber.avatarUrl}
          alt={barber.name}
          className="h-full w-full object-cover object-top transition duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/20 to-transparent" />

        <div className="absolute left-4 top-4 flex items-center gap-2">
          <span className="rounded-full border border-gold/40 bg-obsidian/80 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-gold backdrop-blur-md">
            {formatGrade(barber.grade)}
          </span>
        </div>

        <div className="absolute right-4 top-4 flex items-center gap-1 rounded-full border border-white/15 bg-obsidian/80 px-2.5 py-1 text-xs font-semibold text-ivory backdrop-blur-md">
          <Star className="h-3.5 w-3.5 fill-gold text-gold" />
          {barber.rating.toFixed(2)}
        </div>

        <div className="absolute inset-x-4 bottom-4">
          <h3 className="font-serif text-2xl font-semibold text-ivory">
            {barber.name}
          </h3>
          <p className="mt-0.5 text-xs text-ivory/75">
            Стаж {formatExperience(barber.experienceYears)} •{" "}
            {barber.reviewsCount} отзывов
          </p>
        </div>
      </Link>

      <div className="flex flex-1 flex-col justify-between p-5">
        <div className="space-y-3">
          <div className="flex flex-wrap gap-1.5">
            {barber.specializations.slice(0, 3).map((spec) => (
              <span
                key={spec}
                className="rounded-md border border-white/10 bg-graphite px-2.5 py-1 text-[11px] text-ivory/75"
              >
                {spec}
              </span>
            ))}
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-gold/20 bg-gold/5 px-3 py-2 text-xs text-ivory/90">
            <CalendarClock className="h-4 w-4 shrink-0 text-gold" />
            <span>
              Ближайший слот:{" "}
              <strong className="font-semibold text-gold-light">
                {barber.nextAvailableSlot.label}
              </strong>
            </span>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-2.5">
          <Link
            href={`/barbers/${barber.slug}`}
            className="inline-flex items-center justify-center gap-1 rounded-xl border border-white/15 bg-white/5 px-3 py-2.5 text-xs font-semibold uppercase tracking-wider text-ivory transition hover:border-gold/50 hover:text-gold"
          >
            Подробнее
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
          <Link
            href={`/booking?barber=${barber.slug}`}
            className="inline-flex items-center justify-center rounded-xl bg-gold px-3 py-2.5 text-xs font-semibold uppercase tracking-wider text-obsidian transition hover:bg-gold-light"
          >
            Записаться
          </Link>
        </div>
      </div>
    </article>
  );
}
