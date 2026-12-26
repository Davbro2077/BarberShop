"use client";

import { Check, Copy, Plus, Save, Send, Trash2 } from "lucide-react";
import { useState } from "react";
import { BARBERS, SHOP_INFO } from "@/data/mock-data";

export default function CabinetProfilePage() {
  const initial = BARBERS[0];
  const [bio, setBio] = useState(initial.bio);
  const [approach, setApproach] = useState(initial.approach);
  const [specsText, setSpecsText] = useState(
    initial.specializations.join(", "),
  );
  const [portfolio, setPortfolio] = useState(initial.portfolio);
  const [copied, setCopied] = useState(false);
  const [saved, setSaved] = useState(false);

  const telegramBindLink = `https://t.me/${SHOP_INFO.telegramBotUsername}?start=barber_ARTEM9X2K`;

  const handleCopy = () => {
    navigator.clipboard?.writeText(telegramBindLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-8">
      <div>
        <span className="text-xs font-semibold uppercase tracking-[0.22em] text-gold">
          Страница на сайте
        </span>
        <h1 className="mt-1 font-serif text-3xl font-semibold text-ivory sm:text-4xl">
          Профиль, портфолио и Telegram
        </h1>
      </div>

      {/* Привязка Telegram */}
      <section className="rounded-3xl border border-gold/30 bg-gold/10 p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-gold">
              <Send className="h-4 w-4" />
              Уведомления мастеру в Telegram
            </div>
            <p className="mt-1 text-sm text-ivory">
              Откройте персональную ссылку в Telegram, чтобы мгновенно получать
              уведомления о новых записях, переносах и отменах.
            </p>
            <p className="mt-1 break-all text-xs text-muted">
              {telegramBindLink}
            </p>
          </div>
          <div className="flex shrink-0 gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-obsidian px-4 py-2.5 text-xs font-semibold text-ivory hover:border-gold"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                  Скопировано
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  Копировать
                </>
              )}
            </button>
            <a
              href={telegramBindLink}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full bg-gold px-4 py-2.5 text-xs font-bold text-obsidian hover:bg-gold-light"
            >
              Открыть бота
            </a>
          </div>
        </div>
      </section>

      {/* Редактирование описания */}
      <section className="space-y-4 rounded-3xl border border-white/10 bg-charcoal p-6">
        <h2 className="font-serif text-2xl font-semibold text-ivory">
          Информация о себе
        </h2>

        <div>
          <label className="text-xs font-semibold uppercase tracking-wider text-muted">
            Биография
          </label>
          <textarea
            rows={3}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            className="mt-2 w-full rounded-xl border border-white/15 bg-obsidian p-3.5 text-sm text-ivory focus:border-gold focus:outline-none"
          />
        </div>

        <div>
          <label className="text-xs font-semibold uppercase tracking-wider text-muted">
            Подход к работе
          </label>
          <textarea
            rows={2}
            value={approach}
            onChange={(e) => setApproach(e.target.value)}
            className="mt-2 w-full rounded-xl border border-white/15 bg-obsidian p-3.5 text-sm text-ivory focus:border-gold focus:outline-none"
          />
        </div>

        <div>
          <label className="text-xs font-semibold uppercase tracking-wider text-muted">
            Теги специализаций (через запятую)
          </label>
          <input
            type="text"
            value={specsText}
            onChange={(e) => setSpecsText(e.target.value)}
            className="mt-2 w-full rounded-xl border border-white/15 bg-obsidian px-3.5 py-3 text-sm text-ivory focus:border-gold focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              setSaved(true);
              setTimeout(() => setSaved(false), 2500);
            }}
            className="inline-flex items-center gap-2 rounded-full bg-gold px-6 py-3 text-xs font-bold uppercase tracking-wider text-obsidian hover:bg-gold-light"
          >
            <Save className="h-4 w-4" />
            Сохранить профиль
          </button>
          {saved && (
            <span className="text-xs text-emerald-300">Изменения сохранены</span>
          )}
        </div>
      </section>

      {/* Портфолио */}
      <section className="space-y-4 rounded-3xl border border-white/10 bg-charcoal p-6">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-2xl font-semibold text-ivory">
            Галерея работ ({portfolio.length})
          </h2>
          <button
            type="button"
            onClick={() =>
              setPortfolio((prev) => [
                ...prev,
                {
                  id: `p-new-${Date.now()}`,
                  imageUrl:
                    "https://images.unsplash.com/photo-1599351431202-1e0f0137899a?auto=format&fit=crop&w=900&q=80",
                  caption: "Новая работа в портфолио",
                  category: "Стрижка",
                },
              ])
            }
            className="inline-flex items-center gap-1.5 rounded-full border border-gold/40 bg-gold/10 px-4 py-2 text-xs font-semibold text-gold hover:bg-gold hover:text-obsidian"
          >
            <Plus className="h-3.5 w-3.5" />
            Добавить фото
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {portfolio.map((item) => (
            <div
              key={item.id}
              className="group relative overflow-hidden rounded-2xl border border-white/10 bg-obsidian"
            >
              <img
                src={item.imageUrl}
                alt={item.caption}
                className="aspect-[4/4.5] w-full object-cover"
              />
              <button
                type="button"
                onClick={() =>
                  setPortfolio((prev) => prev.filter((p) => p.id !== item.id))
                }
                aria-label="Удалить фото"
                className="absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-full bg-obsidian/80 text-red-300 hover:bg-red-500 hover:text-white"
              >
                <Trash2 className="h-4 w-4" />
              </button>
              <div className="p-3">
                <p className="text-xs font-medium text-ivory">{item.caption}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
