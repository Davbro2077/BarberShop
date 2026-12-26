"use client";

import Link from "next/link";
import { CalendarDays, Clock } from "lucide-react";
import { useState } from "react";
import type { DaySlots } from "@/types/shop";

interface BarberQuickSlotsProps {
  barberSlug: string;
  days: DaySlots[];
}

export function BarberQuickSlots({ barberSlug, days }: BarberQuickSlotsProps) {
  const [selectedDate, setSelectedDate] = useState(days[0]?.date ?? "");
  const activeDay = days.find((d) => d.date === selectedDate) ?? days[0];

  return (
    <div className="rounded-2xl border border-white/10 bg-charcoal p-6 sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-xs font-semibold uppercase tracking-[0.22em] text-gold">
            Быстрая запись
          </span>
          <h2 className="mt-1 font-serif text-2xl font-semibold text-ivory sm:text-3xl">
            Ближайшие свободные слоты
          </h2>
        </div>
        <div className="inline-flex items-center gap-2 text-xs text-muted">
          <CalendarDays className="h-4 w-4 text-gold" />
          Нажмите на время для перехода к записи
        </div>
      </div>

      {/* Выбор дня */}
      <div className="mt-6 flex gap-2 overflow-x-auto pb-2">
        {days.map((day) => {
          const isSelected = day.date === activeDay?.date;
          return (
            <button
              key={day.date}
              type="button"
              onClick={() => setSelectedDate(day.date)}
              className={`flex shrink-0 flex-col items-center rounded-xl border px-4 py-2.5 text-center transition ${
                isSelected
                  ? "border-gold bg-gold/15 text-gold-light"
                  : "border-white/10 bg-obsidian/70 text-ivory/80 hover:border-white/25"
              }`}
            >
              <span className="text-[11px] uppercase tracking-wider opacity-75">
                {day.weekday}
              </span>
              <span className="mt-0.5 text-sm font-semibold">{day.label}</span>
              <span className="mt-0.5 text-[10px] text-muted">
                {day.slots.length} слотов
              </span>
            </button>
          );
        })}
      </div>

      {/* Слоты выбранного дня */}
      {activeDay && activeDay.slots.length > 0 ? (
        <div className="mt-5 flex flex-wrap gap-2.5">
          {activeDay.slots.map((slot) => (
            <Link
              key={slot}
              href={`/booking?barber=${barberSlug}&date=${activeDay.date}&time=${slot}`}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-obsidian px-4 py-2.5 text-sm font-medium text-ivory transition hover:border-gold hover:bg-gold hover:text-obsidian"
            >
              <Clock className="h-3.5 w-3.5 opacity-75" />
              {slot}
            </Link>
          ))}
        </div>
      ) : (
        <p className="mt-5 text-sm text-muted">
          На выбранную дату свободных окон нет — выберите другой день.
        </p>
      )}
    </div>
  );
}
