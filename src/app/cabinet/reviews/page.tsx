import { Star } from "lucide-react";
import { getReviewsForBarber } from "@/data/mock-data";
import { formatReviewDate } from "@/lib/format";

export default function CabinetReviewsPage() {
  const reviews = getReviewsForBarber("artem-volkov");

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-[0.22em] text-gold">
            Обратная связь
          </span>
          <h1 className="mt-1 font-serif text-3xl font-semibold text-ivory sm:text-4xl">
            Мои отзывы
          </h1>
        </div>
        <div className="flex items-center gap-2 rounded-2xl border border-gold/30 bg-gold/10 px-4 py-2.5">
          <Star className="h-5 w-5 fill-gold text-gold" />
          <span className="font-serif text-2xl font-semibold text-ivory">
            4.98
          </span>
          <span className="text-xs text-muted">• 142 отзыва</span>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {reviews.map((rev) => (
          <article
            key={rev.id}
            className="rounded-2xl border border-white/10 bg-charcoal p-6"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`h-4 w-4 ${
                      i < rev.rating ? "fill-gold text-gold" : "text-white/20"
                    }`}
                  />
                ))}
              </div>
              <span className="text-xs text-muted">
                {formatReviewDate(rev.createdAt)}
              </span>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-ivory/85">
              «{rev.comment}»
            </p>
            <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3 text-xs">
              <span className="font-semibold text-ivory">{rev.authorName}</span>
              <span className="text-gold">{rev.serviceName}</span>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
