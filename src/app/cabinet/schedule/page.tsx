"use client";

import { Plus, Save, Trash2 } from "lucide-react";
import { useState } from "react";
import {
  DEFAULT_WEEK_SCHEDULE,
  INITIAL_TIME_BLOCKS,
  type MockTimeBlock,
  type MockWorkingDay,
} from "@/data/admin-mock-data";

export default function CabinetSchedulePage() {
  const [schedule, setSchedule] = useState<MockWorkingDay[]>(
    DEFAULT_WEEK_SCHEDULE,
  );
  const [blocks, setBlocks] = useState<MockTimeBlock[]>(() =>
    INITIAL_TIME_BLOCKS.filter((b) => b.barberSlug === "artem-volkov"),
  );
  const [blockDate, setBlockDate] = useState("2026-12-27");
  const [blockStart, setBlockStart] = useState("13:00");
  const [blockEnd, setBlockEnd] = useState("14:00");
  const [blockReason, setBlockReason] = useState("Обеденный перерыв");
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  const toggleDayOff = (dayOfWeek: number) => {
    setSchedule((prev) =>
      prev.map((d) =>
        d.dayOfWeek === dayOfWeek ? { ...d, isDayOff: !d.isDayOff } : d,
      ),
    );
  };

  const updateTime = (
    dayOfWeek: number,
    field: "startTime" | "endTime",
    value: string,
  ) => {
    setSchedule((prev) =>
      prev.map((d) =>
        d.dayOfWeek === dayOfWeek ? { ...d, [field]: value } : d,
      ),
    );
  };

  const addBlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (!blockReason.trim()) return;
    setBlocks((prev) => [
      {
        id: `tb-${Date.now()}`,
        barberSlug: "artem-volkov",
        barberName: "Артём Волков",
        date: blockDate,
        startTime: blockStart,
        endTime: blockEnd,
        reason: blockReason.trim(),
      },
      ...prev,
    ]);
    setSavedMsg("Блокировка времени добавлена в ваше расписание.");
  };

  return (
    <div className="space-y-8">
      <div>
        <span className="text-xs font-semibold uppercase tracking-[0.22em] text-gold">
          Моё время
        </span>
        <h1 className="mt-1 font-serif text-3xl font-semibold text-ivory sm:text-4xl">
          График работы и перерывы
        </h1>
      </div>

      {savedMsg && (
        <div className="rounded-2xl border border-emerald-500/35 bg-emerald-500/15 px-4 py-3 text-xs text-emerald-200">
          {savedMsg}
        </div>
      )}

      <div className="grid gap-6 xl:grid-cols-12">
        {/* Недельный шаблон */}
        <section className="rounded-3xl border border-white/10 bg-charcoal p-6 xl:col-span-7">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-2xl font-semibold text-ivory">
              Рабочая неделя
            </h2>
            <button
              type="button"
              onClick={() => setSavedMsg("Недельный график сохранён.")}
              className="inline-flex items-center gap-1.5 rounded-full bg-gold px-4 py-2 text-xs font-bold uppercase tracking-wider text-obsidian hover:bg-gold-light"
            >
              <Save className="h-3.5 w-3.5" />
              Сохранить
            </button>
          </div>

          <div className="mt-5 space-y-2.5">
            {schedule.map((day) => (
              <div
                key={day.dayOfWeek}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-obsidian/70 px-4 py-3"
              >
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={!day.isDayOff}
                    onChange={() => toggleDayOff(day.dayOfWeek)}
                    className="h-4 w-4 accent-[#c9a25e]"
                  />
                  <span className="w-28 text-sm font-medium text-ivory">
                    {day.label}
                  </span>
                </div>

                {day.isDayOff ? (
                  <span className="rounded-full border border-white/10 px-3 py-1 text-xs text-muted">
                    Выходной
                  </span>
                ) : (
                  <div className="flex items-center gap-2 text-xs">
                    <input
                      type="time"
                      value={day.startTime}
                      onChange={(e) =>
                        updateTime(day.dayOfWeek, "startTime", e.target.value)
                      }
                      className="rounded-lg border border-white/15 bg-charcoal px-2.5 py-1.5 text-ivory"
                    />
                    <span className="text-muted">—</span>
                    <input
                      type="time"
                      value={day.endTime}
                      onChange={(e) =>
                        updateTime(day.dayOfWeek, "endTime", e.target.value)
                      }
                      className="rounded-lg border border-white/15 bg-charcoal px-2.5 py-1.5 text-ivory"
                    />
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* Блокировки / перерывы */}
        <section className="space-y-5 rounded-3xl border border-white/10 bg-charcoal p-6 xl:col-span-5">
          <h2 className="font-serif text-2xl font-semibold text-ivory">
            Перерывы и отгулы
          </h2>

          <form
            onSubmit={addBlock}
            className="space-y-3 rounded-2xl border border-white/10 bg-obsidian/70 p-4"
          >
            <div className="grid grid-cols-3 gap-2">
              <input
                type="date"
                value={blockDate}
                onChange={(e) => setBlockDate(e.target.value)}
                className="rounded-xl border border-white/15 bg-charcoal px-2.5 py-2 text-xs text-ivory"
              />
              <input
                type="time"
                value={blockStart}
                onChange={(e) => setBlockStart(e.target.value)}
                className="rounded-xl border border-white/15 bg-charcoal px-2.5 py-2 text-xs text-ivory"
              />
              <input
                type="time"
                value={blockEnd}
                onChange={(e) => setBlockEnd(e.target.value)}
                className="rounded-xl border border-white/15 bg-charcoal px-2.5 py-2 text-xs text-ivory"
              />
            </div>
            <input
              type="text"
              value={blockReason}
              onChange={(e) => setBlockReason(e.target.value)}
              placeholder="Причина (например, обед или отгул)"
              className="w-full rounded-xl border border-white/15 bg-charcoal px-3 py-2 text-xs text-ivory"
            />
            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-gold/40 bg-gold/10 py-2.5 text-xs font-semibold text-gold hover:bg-gold hover:text-obsidian"
            >
              <Plus className="h-3.5 w-3.5" />
              Заблокировать интервал
            </button>
          </form>

          <div className="space-y-2.5">
            {blocks.map((block) => (
              <div
                key={block.id}
                className="flex items-center justify-between rounded-xl border border-white/10 bg-obsidian/60 px-4 py-3 text-xs"
              >
                <div>
                  <p className="font-semibold text-ivory">{block.reason}</p>
                  <p className="text-muted">
                    {block.date} • {block.startTime} — {block.endTime}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setBlocks((prev) => prev.filter((b) => b.id !== block.id))
                  }
                  aria-label="Удалить перерыв"
                  className="text-muted hover:text-red-400"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
