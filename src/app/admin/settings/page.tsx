"use client";

import { Save } from "lucide-react";
import { useState } from "react";
import { SHOP_INFO } from "@/data/mock-data";

export default function AdminSettingsPage() {
  const [name, setName] = useState(SHOP_INFO.name);
  const [phone, setPhone] = useState(SHOP_INFO.phone);
  const [address, setAddress] = useState(SHOP_INFO.address);
  const [workHours, setWorkHours] = useState(SHOP_INFO.workHoursText);
  const [botUsername, setBotUsername] = useState(SHOP_INFO.telegramBotUsername);
  const [slotStepMin, setSlotStepMin] = useState(30);
  const [timezone, setTimezone] = useState("Europe/Moscow");
  const [saved, setSaved] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch("/api/admin/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        phone,
        address,
        workHoursText: workHours,
        telegramBotUsername: botUsername,
        slotStepMin,
        timezone,
      }),
    }).catch(() => {});
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="space-y-6">
      <div>
        <span className="text-xs font-semibold uppercase tracking-[0.22em] text-gold">
          Конфигурация
        </span>
        <h1 className="mt-1 font-serif text-3xl font-semibold text-ivory sm:text-4xl">
          Настройки барбершопа
        </h1>
      </div>

      <form
        onSubmit={handleSave}
        className="max-w-2xl space-y-5 rounded-3xl border border-white/10 bg-charcoal p-6 sm:p-8"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-muted">
              Название бренда
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-white/15 bg-obsidian px-3.5 py-2.5 text-sm text-ivory focus:border-gold focus:outline-none"
            />
          </div>
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-muted">
              Телефон
            </label>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-white/15 bg-obsidian px-3.5 py-2.5 text-sm text-ivory focus:border-gold focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="text-xs font-semibold uppercase tracking-wider text-muted">
            Адрес
          </label>
          <input
            type="text"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-white/15 bg-obsidian px-3.5 py-2.5 text-sm text-ivory focus:border-gold focus:outline-none"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-muted">
              Режим работы
            </label>
            <input
              type="text"
              value={workHours}
              onChange={(e) => setWorkHours(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-white/15 bg-obsidian px-3.5 py-2.5 text-sm text-ivory focus:border-gold focus:outline-none"
            />
          </div>
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-muted">
              Telegram Bot Username
            </label>
            <input
              type="text"
              value={botUsername}
              onChange={(e) => setBotUsername(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-white/15 bg-obsidian px-3.5 py-2.5 text-sm text-ivory focus:border-gold focus:outline-none"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-muted">
              Шаг сетки слотов (мин)
            </label>
            <select
              value={slotStepMin}
              onChange={(e) => setSlotStepMin(Number(e.target.value))}
              className="mt-1.5 w-full rounded-xl border border-white/15 bg-obsidian px-3.5 py-2.5 text-sm text-ivory"
            >
              <option value={15}>15 минут</option>
              <option value={30}>30 минут</option>
              <option value={60}>60 минут</option>
            </select>
          </div>
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-muted">
              Часовой пояс
            </label>
            <input
              type="text"
              value={timezone}
              onChange={(e) => setTimezone(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-white/15 bg-obsidian px-3.5 py-2.5 text-sm text-ivory"
            />
          </div>
        </div>

        <div className="flex items-center gap-4 pt-2">
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-full bg-gold px-6 py-3 text-xs font-bold uppercase tracking-wider text-obsidian hover:bg-gold-light"
          >
            <Save className="h-4 w-4" />
            Сохранить настройки
          </button>
          {saved && (
            <span className="text-xs text-emerald-300">
              Настройки сохранены
            </span>
          )}
        </div>
      </form>
    </div>
  );
}
