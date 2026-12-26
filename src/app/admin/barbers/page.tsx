"use client";

import { Plus, Send, Star, X } from "lucide-react";
import { useState } from "react";
import { BARBERS } from "@/data/mock-data";
import { formatExperience, formatGrade } from "@/lib/format";
import type { Barber, BarberGrade } from "@/types/shop";

export default function AdminBarbersPage() {
  const [barbers, setBarbers] = useState<Barber[]>(BARBERS);
  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [grade, setGrade] = useState<BarberGrade>("BARBER");
  const [experienceYears, setExperienceYears] = useState(3);

  const toggleActive = (id: string) => {
    setBarbers((prev) =>
      prev.map((b) => (b.id === id ? { ...b, isActive: !b.isActive } : b)),
    );
  };

  const handleAddBarber = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const slug = name
      .toLowerCase()
      .replace(/[^a-zа-я0-9]+/gi, "-")
      .replace(/^-|-$/g, "");

    const newBarber: Barber = {
      id: `brb-${Date.now()}`,
      slug: slug || `barber-${Date.now()}`,
      name: name.trim(),
      grade,
      experienceYears,
      bio: "Новый мастер команды NOIR & BLADE.",
      approach: "Внимание к деталям и чистый силуэт.",
      specializations: ["Мужские стрижки", "Борода"],
      avatarUrl:
        "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=900&q=80",
      rating: 5.0,
      reviewsCount: 0,
      nextAvailableSlot: {
        date: "2026-12-27",
        time: "12:00",
        label: "Завтра, 12:00",
      },
      portfolio: [],
      serviceOverrides: [],
      isActive: true,
    };
    setBarbers((prev) => [...prev, newBarber]);
    setModalOpen(false);
    setName("");
    setEmail("");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-[0.22em] text-gold">
            Персонал
          </span>
          <h1 className="mt-1 font-serif text-3xl font-semibold text-ivory sm:text-4xl">
            Мастера и учётные записи
          </h1>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-full bg-gold px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-obsidian hover:bg-gold-light"
        >
          <Plus className="h-4 w-4" />
          Добавить мастера
        </button>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {barbers.map((barber) => (
          <div
            key={barber.id}
            className="flex flex-col justify-between gap-4 rounded-2xl border border-white/10 bg-charcoal p-5"
          >
            <div className="flex items-start gap-4">
              <img
                src={barber.avatarUrl}
                alt={barber.name}
                className="h-16 w-16 rounded-full object-cover object-top"
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="truncate font-serif text-2xl font-semibold text-ivory">
                    {barber.name}
                  </h2>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                      barber.isActive
                        ? "border-emerald-500/35 bg-emerald-500/15 text-emerald-300"
                        : "border-zinc-500/35 bg-zinc-500/15 text-zinc-400"
                    }`}
                  >
                    {barber.isActive ? "Активен" : "Скрыт"}
                  </span>
                </div>
                <p className="text-xs text-muted">
                  {formatGrade(barber.grade)} • Стаж{" "}
                  {formatExperience(barber.experienceYears)} • slug:{" "}
                  <code>{barber.slug}</code>
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-3 text-xs">
                  <span className="inline-flex items-center gap-1 text-gold">
                    <Star className="h-3.5 w-3.5 fill-gold" />
                    {barber.rating.toFixed(2)} ({barber.reviewsCount})
                  </span>
                  <span className="inline-flex items-center gap-1 text-emerald-300">
                    <Send className="h-3 w-3" />
                    Telegram привязан
                  </span>
                  <span className="text-muted">
                    Инд. цен: {barber.serviceOverrides.length}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-white/10 pt-3 text-xs">
              <span className="text-muted">
                Роль: <strong className="text-ivory">BARBER</strong>
              </span>
              <button
                type="button"
                onClick={() => toggleActive(barber.id)}
                className="rounded-lg border border-white/15 px-3 py-1.5 font-medium text-ivory hover:border-gold hover:text-gold"
              >
                {barber.isActive ? "Скрыть с сайта" : "Активировать"}
              </button>
            </div>
          </div>
        ))}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
          <form
            onSubmit={handleAddBarber}
            className="w-full max-w-md space-y-4 rounded-3xl border border-white/15 bg-charcoal p-6"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-2xl font-semibold text-ivory">
                Новый мастер (BARBER)
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="text-muted"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div>
              <label className="text-xs text-muted">Имя и фамилия</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Алексей Громов"
                className="mt-1 w-full rounded-xl border border-white/15 bg-obsidian px-3 py-2.5 text-sm text-ivory"
              />
            </div>

            <div>
              <label className="text-xs text-muted">
                Email для входа в кабинет
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="barber@noirblade.ru"
                className="mt-1 w-full rounded-xl border border-white/15 bg-obsidian px-3 py-2.5 text-sm text-ivory"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-muted">Грейд</label>
                <select
                  value={grade}
                  onChange={(e) => setGrade(e.target.value as BarberGrade)}
                  className="mt-1 w-full rounded-xl border border-white/15 bg-obsidian px-3 py-2.5 text-sm text-ivory"
                >
                  <option value="JUNIOR">Junior Barber</option>
                  <option value="BARBER">Barber</option>
                  <option value="SENIOR">Senior Barber</option>
                  <option value="TOP">Top Barber</option>
                  <option value="BRAND">Brand Barber</option>
                </select>
              </div>
              <div>
                <label className="text-xs text-muted">Стаж (лет)</label>
                <input
                  type="number"
                  min={1}
                  max={30}
                  value={experienceYears}
                  onChange={(e) => setExperienceYears(Number(e.target.value))}
                  className="mt-1 w-full rounded-xl border border-white/15 bg-obsidian px-3 py-2.5 text-sm text-ivory"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full rounded-full bg-gold py-3 text-xs font-bold uppercase tracking-wider text-obsidian"
            >
              Создать мастера и аккаунт
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
