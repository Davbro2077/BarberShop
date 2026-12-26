"use client";

import Link from "next/link";
import { ChevronLeft, ChevronRight, Quote, Star } from "lucide-react";
import { useState } from "react";
import { formatReviewDate } from "@/lib/format";
import type { Review } from "@/types/shop";

interface ReviewsSliderProps {
  reviews: Review[];
}

export function ReviewsSlider({ reviews }: ReviewsSliderProps) {
  const [startIndex, setStartIndex] = useState(0);
  const total = reviews.length;

  const handlePrev = () => {
    setStartIndex((prev) => (prev - 1 + total) % total);
  };

  const handleNext = () => {
    setStartIndex((prev) => (prev + 1) % total);
  };

  const visibleReviews = [
    reviews[startIndex % total],
    reviews[(startIndex + 1) % total],
    reviews[(startIndex + 2) % total],
  ].filter(Boolean);

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="text-xs font-semibold uppercase tracking-[0.24em] text-gold">
            Отзывы гостей
          </span>
          <h2 className="mt-2 font-serif text-3xl font-semibold text-ivory sm:text-4xl">
            Доверие, проверенное временем
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Предыдущий отзыв"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-graphite text-ivory transition hover:border-gold hover:text-gold"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={handleNext}
            aria-label="Следующий отзыв"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-graphite text-ivory transition hover:border-gold hover:text-gold"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {visibleReviews.map((review) => (
          <article
            key={review.id}
            className="flex flex-col justify-between rounded-2xl border border-white/10 bg-charcoal p-6 transition hover:border-gold/30"
          >
            <div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1 text-gold">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`h-4 w-4 ${
                        i < review.rating
                          ? "fill-gold text-gold"
                          : "text-white/15"
                      }`}
                    />
                  ))}
                </div>
                <Quote className="h-5 w-5 text-gold/30" />
              </div>

              <p className="mt-4 text-sm leading-relaxed text-ivory/85">
                «{review.comment}»
              </p>
            </div>

            <div className="mt-6 border-t border-white/10 pt-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-ivory">
                  {review.authorName}
                </span>
                <span className="text-xs text-muted">
                  {formatReviewDate(review.createdAt)}
                </span>
              </div>
              <div className="mt-1.5 flex items-center justify-between text-xs text-muted">
                <span>{review.serviceName}</span>
                <Link
                  href={`/barbers/${review.barberSlug}`}
                  className="text-gold transition hover:underline"
                >
                  {review.barberName}
                </Link>
              </div>
            </div>
          </article>
        ))}
      </div>

      <div className="flex items-center justify-center gap-2">
        {reviews.map((r, idx) => (
          <button
            key={r.id}
            type="button"
            aria-label={`Перейти к отзыву ${idx + 1}`}
            onClick={() => setStartIndex(idx)}
            className={`h-1.5 rounded-full transition-all ${
              idx === startIndex
                ? "w-8 bg-gold"
                : "w-2 bg-white/20 hover:bg-white/40"
            }`}
          />
        ))}
      </div>
    </div>
  );
}
