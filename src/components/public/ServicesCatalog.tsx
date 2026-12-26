"use client";

import Link from "next/link";
import { ArrowRight, Clock, Flame } from "lucide-react";
import { useState } from "react";
import { formatDuration, formatPrice } from "@/lib/format";
import type { Service, ServiceCategory } from "@/types/shop";

interface ServicesCatalogProps {
  categories: ServiceCategory[];
  services: Service[];
}

export function ServicesCatalog({
  categories,
  services,
}: ServicesCatalogProps) {
  const [activeCategory, setActiveCategory] = useState<string>("all");

  const visibleCategories =
    activeCategory === "all"
      ? categories
      : categories.filter((c) => c.slug === activeCategory);

  return (
    <div>
      {/* Фильтр категорий */}
      <div className="flex flex-wrap gap-2.5">
        <button
          type="button"
          onClick={() => setActiveCategory("all")}
          className={`rounded-full px-5 py-2.5 text-xs font-semibold uppercase tracking-wider transition ${
            activeCategory === "all"
              ? "bg-gold text-obsidian"
              : "border border-white/15 bg-charcoal text-ivory/80 hover:border-gold/50 hover:text-gold"
          }`}
        >
          Все услуги
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setActiveCategory(cat.slug)}
            className={`rounded-full px-5 py-2.5 text-xs font-semibold uppercase tracking-wider transition ${
              activeCategory === cat.slug
                ? "bg-gold text-obsidian"
                : "border border-white/15 bg-charcoal text-ivory/80 hover:border-gold/50 hover:text-gold"
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* Секции по категориям */}
      <div className="mt-10 space-y-12">
        {visibleCategories.map((category) => {
          const catServices = services.filter(
            (s) => s.categorySlug === category.slug,
          );
          return (
            <section key={category.id} className="space-y-5">
              <div className="border-b border-white/10 pb-4">
                <h2 className="font-serif text-3xl font-semibold text-ivory">
                  {category.name}
                </h2>
                <p className="mt-1 text-sm text-muted">
                  {category.description}
                </p>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                {catServices.map((service) => (
                  <div
                    key={service.id}
                    className="group flex flex-col justify-between rounded-2xl border border-white/10 bg-charcoal p-6 transition hover:border-gold/40"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-serif text-2xl font-semibold text-ivory">
                            {service.name}
                          </h3>
                          {service.isPopular && (
                            <span className="inline-flex items-center gap-1 rounded-full border border-gold/35 bg-gold/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-gold">
                              <Flame className="h-3 w-3" />
                              Хит
                            </span>
                          )}
                        </div>
                        <span className="shrink-0 text-lg font-semibold text-gold">
                          {formatPrice(service.priceRub)}
                        </span>
                      </div>
                      <p className="mt-2.5 text-sm leading-relaxed text-muted">
                        {service.description}
                      </p>
                    </div>

                    <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4">
                      <span className="inline-flex items-center gap-1.5 text-xs text-ivory/75">
                        <Clock className="h-3.5 w-3.5 text-gold" />
                        {formatDuration(service.durationMin)}
                      </span>
                      <Link
                        href={`/booking?service=${service.slug}`}
                        className="inline-flex items-center gap-1.5 rounded-full border border-gold/40 bg-gold/10 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-gold transition hover:bg-gold hover:text-obsidian"
                      >
                        Записаться
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
