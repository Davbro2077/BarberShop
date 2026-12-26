"use client";

import { Save } from "lucide-react";
import { useState } from "react";
import {
  DEFAULT_WEEK_SCHEDULE,
  type MockWorkingDay,
} from "@/data/admin-mock-data";
import { BARBERS } from "@/data/mock-data";

export default function AdminSchedulesPage() {
  const [selectedBarber, setSelectedBarber] = useState(BARBERS[0].slug);
  const [schedulesByBarber, setSchedulesByBarber] = useState<
    Record<string, MockWorkingDay[]>
  >(() =>
    Object.fromEntries(
      BARBERS.map((b) => [b.slug, DEFAULT_WEEK_SCHEDULE.map((d) => ({ ...d }))]),
    ),
  );
  const [savedToast, setSavedToast] = useState<string | null>(null);

  const currentSchedule =
    schedulesByBarber[selectedBarber] ?? DEFAULT_WEEK_SCHEDULE;

  const updateDay = (
    dayOfWeek: number,
    patch: Partial<MockWorkingDay>,
  ) => {
    setSchedulesByBarber((prev) => ({
      ...prev,
      [selectedBarber]: (prev[selectedBarber] ?? DEFAULT_WEEK_SCHEDULE).map(
        (d) => (d.dayOfWeek === dayOfWeek ? { ...d, ...patch } : d),
      ),
    }));
  };

  return (
    <div className="space-y-6">
      <div>
        <span className="text-xs font-semibold uppercase tracking-[0.22em] text-gold">
          Расписание команды
        </span>
        <h1 className="mt-1 font-serif text-3xl font-semibold text-ivory sm:text-4xl">
          Графики работы всех мастеров
        </h1>
      </div>

      {/* Выбор мастера */}
      <div className="flex flex-wrap gap-2">
        {BARBERS.map((barber) => (
          <button
            key={barber.id}
            type="button"
            onClick={() => setSelectedBarber(barber.slug)}
            className={`flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition ${
              selectedBarber === barber.slug
                ? "border-gold bg-gold text-obsidian"
                : "border-white/15 bg-charcoal text-ivory/80 hover:border-gold/50"
            }`}
          >
            {barber.name}
          </button>
        ))}
      </div>

      {savedToast && (
        <div className="rounded-2xl border border-emerald-500/35 bg-emerald-500/15 px-4 py-3 text-xs text-emerald-200">
          {savedToast}
        </div>
      )}

      <div className="max-w-3xl rounded-3xl border border-white/10 bg-charcoal p-6">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-2xl font-semibold text-ivory">
            Недельный график:{" "}
            {BARBERS.find((b) => b.slug === selectedBarber)?.name}
          </h2>
          <button
            type="button"
            onClick={() =>
              setSavedToast("График выбранного мастера успешно обновлён.")
            }
            className="inline-flex items-center gap-1.5 rounded-full bg-gold px-4 py-2 text-xs font-bold uppercase tracking-wider text-obsidian"
          >
            <Save className="h-3.5 w-3.5" />
            Сохранить
          </button>
        </div>

        <div className="mt-5 space-y-2.5">
          {currentSchedule.map((day) => (
            <div
              key={day.dayOfWeek}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-obsidian/70 px-4 py-3"
            >
              <label className="flex items-center gap-3 text-sm text-ivory">
                <input
                  type="checkbox"
                  checked={!day.isDayOff}
                  onChange={() =>
                    updateDay(day.dayOfWeek, { isDayOff: !day.isDayOff })
                  }
                  className="h-4 w-4 accent-[#c9a25e]"
                />
                <span className="w-28 font-medium">{day.label}</span>
              </label>

              {day.isDayOff ? (
                <span className="text-xs text-muted">Выходной</span>
              ) : (
                <div className="flex items-center gap-2 text-xs">
                  <input
                    type="time"
                    value={day.startTime}
                    onChange={(e) =>
                      updateDay(day.dayOfWeek, { startTime: e.target.value })
                    }
                    className="rounded-lg border border-white/15 bg-charcoal px-2.5 py-1.5 text-ivory"
                  />
                  <span className="text-muted">—</span>
                  <input
                    type="time"
                    value={day.endTime}
                    onChange={(e) =>
                      updateDay(day.dayOfWeek, { endTime: e.target.value })
                    }
                    className="rounded-lg border border-white/15 bg-charcoal px-2.5 py-1.5 text-ivory"
                  />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
