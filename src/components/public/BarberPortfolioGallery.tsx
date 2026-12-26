"use client";

import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import type { BarberPortfolioItem } from "@/types/shop";

interface BarberPortfolioGalleryProps {
  items: BarberPortfolioItem[];
  barberName: string;
}

export function BarberPortfolioGallery({
  items,
  barberName,
}: BarberPortfolioGalleryProps) {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const handleClose = useCallback(() => setLightboxIndex(null), []);

  const handlePrev = useCallback(() => {
    setLightboxIndex((prev) =>
      prev === null ? null : (prev - 1 + items.length) % items.length,
    );
  }, [items.length]);

  const handleNext = useCallback(() => {
    setLightboxIndex((prev) =>
      prev === null ? null : (prev + 1) % items.length,
    );
  }, [items.length]);

  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") handleClose();
      if (e.key === "ArrowLeft") handlePrev();
      if (e.key === "ArrowRight") handleNext();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxIndex, handleClose, handlePrev, handleNext]);

  if (items.length === 0) {
    return null;
  }

  const activeItem = lightboxIndex !== null ? items[lightboxIndex] : null;

  return (
    <div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((item, idx) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setLightboxIndex(idx)}
            className="group relative aspect-[4/5] overflow-hidden rounded-2xl border border-white/10 bg-charcoal text-left focus:outline-none focus:ring-2 focus:ring-gold"
          >
            <img
              src={item.imageUrl}
              alt={`${barberName} — ${item.caption}`}
              className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/20 to-transparent opacity-80 transition group-hover:opacity-95" />

            <span className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-obsidian/70 text-ivory opacity-0 backdrop-blur-md transition group-hover:opacity-100">
              <Expand className="h-4 w-4 text-gold" />
            </span>

            <div className="absolute inset-x-4 bottom-4">
              <span className="inline-block rounded-md bg-gold/20 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-gold-light">
                {item.category}
              </span>
              <p className="mt-1.5 text-sm font-medium text-ivory">
                {item.caption}
              </p>
            </div>
          </button>
        ))}
      </div>

      {activeItem && lightboxIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Просмотр работы мастера"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-md"
          onClick={handleClose}
        >
          <div
            className="relative w-full max-w-4xl overflow-hidden rounded-2xl border border-white/15 bg-charcoal"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={handleClose}
              aria-label="Закрыть просмотр"
              className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-obsidian/80 text-ivory transition hover:border-gold hover:text-gold"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="relative flex max-h-[75vh] items-center justify-center bg-obsidian">
              <img
                src={activeItem.imageUrl}
                alt={activeItem.caption}
                className="max-h-[75vh] w-auto object-contain"
              />

              {items.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={handlePrev}
                    aria-label="Предыдущее фото"
                    className="absolute left-4 flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-obsidian/80 text-ivory transition hover:border-gold hover:text-gold"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={handleNext}
                    aria-label="Следующее фото"
                    className="absolute right-4 flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-obsidian/80 text-ivory transition hover:border-gold hover:text-gold"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 px-6 py-4">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-wider text-gold">
                  {activeItem.category}
                </span>
                <p className="text-sm font-medium text-ivory">
                  {activeItem.caption}
                </p>
              </div>
              <span className="text-xs text-muted">
                {lightboxIndex + 1} / {items.length}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
