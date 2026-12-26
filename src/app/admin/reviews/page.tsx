"use client";

import { Eye, EyeOff, Star, Trash2 } from "lucide-react";
import { useState } from "react";
import { REVIEWS } from "@/data/mock-data";
import { formatReviewDate } from "@/lib/format";

interface ModeratedReview {
  id: string;
  barberName: string;
  authorName: string;
  rating: number;
  comment: string;
  serviceName: string;
  createdAt: string;
  isPublished: boolean;
}

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState<ModeratedReview[]>(() =>
    REVIEWS.map((r) => ({ ...r, isPublished: true })),
  );

  const togglePublish = (id: string) => {
    setReviews((prev) =>
      prev.map((r) =>
        r.id === id ? { ...r, isPublished: !r.isPublished } : r,
      ),
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <span className="text-xs font-semibold uppercase tracking-[0.22em] text-gold">
          Репутация
        </span>
        <h1 className="mt-1 font-serif text-3xl font-semibold text-ivory sm:text-4xl">
          Модерация отзывов
        </h1>
      </div>

      <div className="space-y-3">
        {reviews.map((rev) => (
          <div
            key={rev.id}
            className="flex flex-col justify-between gap-4 rounded-2xl border border-white/10 bg-charcoal p-5 lg:flex-row lg:items-center"
          >
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2.5 text-xs">
                <div className="flex items-center gap-0.5">
                  {Array.from({ length: 5 }).map((_, idx) => (
                    <Star
                      key={idx}
                      className={`h-3.5 w-3.5 ${
                        idx < rev.rating
                          ? "fill-gold text-gold"
                          : "text-white/20"
                      }`}
                    />
                  ))}
                </div>
                <span className="font-semibold text-ivory">
                  {rev.authorName}
                </span>
                <span className="text-muted">→ {rev.barberName}</span>
                <span className="text-gold">{rev.serviceName}</span>
                <span className="text-muted">
                  {formatReviewDate(rev.createdAt)}
                </span>
              </div>
              <p className="text-sm text-ivory/85">«{rev.comment}»</p>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() => togglePublish(rev.id)}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold ${
                  rev.isPublished
                    ? "border-emerald-500/35 bg-emerald-500/15 text-emerald-300"
                    : "border-white/15 bg-obsidian text-muted"
                }`}
              >
                {rev.isPublished ? (
                  <>
                    <Eye className="h-3.5 w-3.5" />
                    Опубликован
                  </>
                ) : (
                  <>
                    <EyeOff className="h-3.5 w-3.5" />
                    Скрыт
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() =>
                  setReviews((prev) => prev.filter((r) => r.id !== rev.id))
                }
                aria-label="Удалить отзыв"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 text-muted hover:border-red-500/40 hover:text-red-400"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
