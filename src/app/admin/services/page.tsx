"use client";

import { Clock, Flame, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { SERVICE_CATEGORIES, SERVICES } from "@/data/mock-data";
import { formatDuration, formatPrice } from "@/lib/format";
import type { Service } from "@/types/shop";

export default function AdminServicesPage() {
  const [services, setServices] = useState<Service[]>(SERVICES);
  const [name, setName] = useState("");
  const [categorySlug, setCategorySlug] = useState(SERVICE_CATEGORIES[0].slug);
  const [durationMin, setDurationMin] = useState(60);
  const [priceRub, setPriceRub] = useState(2500);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setServices((prev) => [
      {
        id: `srv-${Date.now()}`,
        slug: `service-${Date.now()}`,
        categorySlug,
        name: name.trim(),
        description: "Новая услуга барбершопа.",
        durationMin,
        priceRub,
        isPopular: false,
      },
      ...prev,
    ]);
    setName("");
  };

  return (
    <div className="space-y-6">
      <div>
        <span className="text-xs font-semibold uppercase tracking-[0.22em] text-gold">
          Каталог
        </span>
        <h1 className="mt-1 font-serif text-3xl font-semibold text-ivory sm:text-4xl">
          Услуги и базовые цены
        </h1>
      </div>

      {/* Быстрое добавление услуги */}
      <form
        onSubmit={handleAdd}
        className="grid gap-3 rounded-2xl border border-white/10 bg-charcoal p-5 sm:grid-cols-2 lg:grid-cols-5"
      >
        <input
          type="text"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Название услуги"
          className="rounded-xl border border-white/15 bg-obsidian px-3 py-2.5 text-xs text-ivory"
        />
        <select
          value={categorySlug}
          onChange={(e) => setCategorySlug(e.target.value)}
          className="rounded-xl border border-white/15 bg-obsidian px-3 py-2.5 text-xs text-ivory"
        >
          {SERVICE_CATEGORIES.map((c) => (
            <option key={c.id} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>
        <input
          type="number"
          min={15}
          step={15}
          value={durationMin}
          onChange={(e) => setDurationMin(Number(e.target.value))}
          placeholder="Минут"
          className="rounded-xl border border-white/15 bg-obsidian px-3 py-2.5 text-xs text-ivory"
        />
        <input
          type="number"
          min={100}
          step={100}
          value={priceRub}
          onChange={(e) => setPriceRub(Number(e.target.value))}
          placeholder="Цена (₽)"
          className="rounded-xl border border-white/15 bg-obsidian px-3 py-2.5 text-xs text-ivory"
        />
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-gold px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-obsidian hover:bg-gold-light"
        >
          <Plus className="h-4 w-4" />
          Добавить
        </button>
      </form>

      {/* Список услуг */}
      <div className="overflow-x-auto rounded-3xl border border-white/10 bg-charcoal p-5">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-white/10 text-muted">
              <th className="pb-3 pr-4">Услуга</th>
              <th className="pb-3 pr-4">Категория</th>
              <th className="pb-3 pr-4">Длительность</th>
              <th className="pb-3 pr-4">Цена</th>
              <th className="pb-3 pr-4">Популярная</th>
              <th className="pb-3 text-right">Действие</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {services.map((srv) => {
              const cat = SERVICE_CATEGORIES.find(
                (c) => c.slug === srv.categorySlug,
              );
              return (
                <tr key={srv.id}>
                  <td className="py-3.5 pr-4 font-semibold text-ivory">
                    {srv.name}
                  </td>
                  <td className="py-3.5 pr-4 text-muted">
                    {cat?.name ?? srv.categorySlug}
                  </td>
                  <td className="py-3.5 pr-4 text-ivory/80">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5 text-gold" />
                      {formatDuration(srv.durationMin)}
                    </span>
                  </td>
                  <td className="py-3.5 pr-4 font-semibold text-gold">
                    {formatPrice(srv.priceRub)}
                  </td>
                  <td className="py-3.5 pr-4">
                    <button
                      type="button"
                      onClick={() =>
                        setServices((prev) =>
                          prev.map((s) =>
                            s.id === srv.id
                              ? { ...s, isPopular: !s.isPopular }
                              : s,
                          ),
                        )
                      }
                      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                        srv.isPopular
                          ? "border-gold/40 bg-gold/15 text-gold"
                          : "border-white/10 text-muted"
                      }`}
                    >
                      <Flame className="h-3 w-3" />
                      {srv.isPopular ? "Да" : "Нет"}
                    </button>
                  </td>
                  <td className="py-3.5 text-right">
                    <button
                      type="button"
                      onClick={() =>
                        setServices((prev) =>
                          prev.filter((s) => s.id !== srv.id),
                        )
                      }
                      aria-label="Удалить услугу"
                      className="text-muted hover:text-red-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
