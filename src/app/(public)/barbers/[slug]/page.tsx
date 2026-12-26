import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CalendarClock,
  Clock,
  Quote,
  Star,
} from "lucide-react";
import { BarberPortfolioGallery } from "@/components/public/BarberPortfolioGallery";
import { BarberQuickSlots } from "@/components/public/BarberQuickSlots";
import {
  getEffectiveServiceForBarber,
  getUpcomingDaysWithSlots,
} from "@/data/mock-data";
import {
  formatDuration,
  formatExperience,
  formatGrade,
  formatPrice,
  formatReviewDate,
} from "@/lib/format";
import {
  getActiveBarbersFromDb,
  getBarberDetailFromDb,
  getCategoriesAndServicesFromDb,
} from "@/lib/shop-data";

interface BarberPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const barbers = await getActiveBarbersFromDb();
  return barbers.map((barber) => ({ slug: barber.slug }));
}

export async function generateMetadata({
  params,
}: BarberPageProps): Promise<Metadata> {
  const { slug } = await params;
  const detail = await getBarberDetailFromDb(slug);
  if (!detail) {
    return { title: "Мастер не найден" };
  }
  return {
    title: `${detail.barber.name} — ${formatGrade(detail.barber.grade)}`,
    description: detail.barber.bio,
  };
}

export default async function BarberProfilePage({ params }: BarberPageProps) {
  const { slug } = await params;
  const [detail, { services }] = await Promise.all([
    getBarberDetailFromDb(slug),
    getCategoriesAndServicesFromDb(),
  ]);

  if (!detail) {
    notFound();
  }

  const { barber, reviews: barberReviews } = detail;
  const upcomingDays = getUpcomingDaysWithSlots(barber.slug, 6);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        href="/barbers"
        className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted transition hover:text-gold"
      >
        <ArrowLeft className="h-4 w-4" />
        Все мастера
      </Link>

      {/* Hero мастера */}
      <section className="mt-6 grid items-center gap-8 rounded-3xl border border-white/10 bg-charcoal p-6 sm:p-8 lg:grid-cols-12 lg:p-10">
        <div className="lg:col-span-5">
          <div className="relative aspect-[4/4.6] overflow-hidden rounded-2xl border border-white/10 bg-graphite">
            <img
              src={barber.avatarUrl}
              alt={barber.name}
              className="h-full w-full object-cover object-top"
            />
            <div className="absolute left-4 top-4 rounded-full border border-gold/40 bg-obsidian/85 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider text-gold backdrop-blur-md">
              {formatGrade(barber.grade)}
            </div>
          </div>
        </div>

        <div className="space-y-6 lg:col-span-7">
          <div>
            <div className="flex flex-wrap items-center gap-3 text-xs text-ivory/80">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-obsidian px-3 py-1 font-semibold">
                <Star className="h-3.5 w-3.5 fill-gold text-gold" />
                {barber.rating.toFixed(2)} ({barber.reviewsCount} отзывов)
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-obsidian px-3 py-1">
                <Award className="h-3.5 w-3.5 text-gold" />
                Стаж {formatExperience(barber.experienceYears)}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/30 bg-gold/10 px-3 py-1 text-gold-light">
                <CalendarClock className="h-3.5 w-3.5" />
                Ближайшее окно: {barber.nextAvailableSlot.label}
              </span>
            </div>

            <h1 className="mt-4 font-serif text-4xl font-semibold text-ivory sm:text-5xl">
              {barber.name}
            </h1>
          </div>

          <p className="text-sm leading-relaxed text-ivory/80 sm:text-base">
            {barber.bio}
          </p>

          <div className="rounded-2xl border border-gold/20 bg-obsidian/70 p-5">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-gold">
              <Quote className="h-4 w-4" />
              Подход к работе
            </div>
            <p className="mt-2 text-sm italic leading-relaxed text-ivory/85">
              «{barber.approach}»
            </p>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted">
              Специализации
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {barber.specializations.map((spec) => (
                <span
                  key={spec}
                  className="rounded-full border border-white/15 bg-graphite px-3.5 py-1.5 text-xs font-medium text-ivory/90"
                >
                  {spec}
                </span>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href={`/booking?barber=${barber.slug}`}
              className="inline-flex items-center gap-2 rounded-full bg-gold px-7 py-3.5 text-xs font-bold uppercase tracking-[0.16em] text-obsidian transition hover:bg-gold-light"
            >
              Записаться к мастеру
              <ArrowRight className="h-4 w-4" />
            </Link>
            <a
              href="#barber-services"
              className="inline-flex items-center justify-center rounded-full border border-white/15 bg-white/5 px-6 py-3.5 text-xs font-semibold uppercase tracking-wider text-ivory transition hover:border-gold/50 hover:text-gold"
            >
              Услуги и цены
            </a>
          </div>
        </div>
      </section>

      {/* Ближайшие свободные слоты */}
      <section className="mt-12">
        <BarberQuickSlots barberSlug={barber.slug} days={upcomingDays} />
      </section>

      {/* Галерея работ с Lightbox */}
      <section className="mt-14 space-y-6">
        <div>
          <span className="text-xs font-semibold uppercase tracking-[0.24em] text-gold">
            Портфолио
          </span>
          <h2 className="mt-1 font-serif text-3xl font-semibold text-ivory">
            Работы мастера
          </h2>
          <p className="mt-1 text-sm text-muted">
            Нажмите на любую фотографию, чтобы открыть просмотр в полном размере
          </p>
        </div>

        <BarberPortfolioGallery
          items={barber.portfolio}
          barberName={barber.name}
        />
      </section>

      {/* Услуги и цены мастера */}
      <section id="barber-services" className="mt-16 space-y-6">
        <div>
          <span className="text-xs font-semibold uppercase tracking-[0.24em] text-gold">
            Персональный прайс
          </span>
          <h2 className="mt-1 font-serif text-3xl font-semibold text-ivory">
            Услуги и цены у {barber.name}
          </h2>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {services.map((service) => {
            const effective = getEffectiveServiceForBarber(service, barber);
            return (
              <div
                key={service.id}
                className="flex items-center justify-between gap-4 rounded-2xl border border-white/10 bg-charcoal p-5 transition hover:border-gold/40"
              >
                <div className="space-y-1">
                  <h3 className="font-serif text-xl font-semibold text-ivory">
                    {service.name}
                  </h3>
                  <div className="flex items-center gap-3 text-xs text-muted">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5 text-gold" />
                      {formatDuration(effective.durationMin)}
                    </span>
                    <span className="font-semibold text-gold">
                      {formatPrice(effective.priceRub)}
                    </span>
                  </div>
                </div>

                <Link
                  href={`/booking?barber=${barber.slug}&service=${service.slug}`}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-gold/40 bg-gold/10 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-gold transition hover:bg-gold hover:text-obsidian"
                >
                  Записаться
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            );
          })}
        </div>
      </section>

      {/* Отзывы о мастере */}
      <section className="mt-16 space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.24em] text-gold">
              Отзывы клиентов
            </span>
            <h2 className="mt-1 font-serif text-3xl font-semibold text-ivory">
              Что говорят о {barber.name}
            </h2>
          </div>
          <div className="flex items-center gap-2 rounded-full border border-white/10 bg-charcoal px-4 py-2 text-sm">
            <Star className="h-4 w-4 fill-gold text-gold" />
            <strong className="text-ivory">{barber.rating.toFixed(2)}</strong>
            <span className="text-muted">• {barber.reviewsCount} оценок</span>
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {barberReviews.map((review) => (
            <article
              key={review.id}
              className="rounded-2xl border border-white/10 bg-charcoal p-6"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-1">
                  {Array.from({ length: 5 }).map((_, idx) => (
                    <Star
                      key={idx}
                      className={`h-4 w-4 ${
                        idx < review.rating
                          ? "fill-gold text-gold"
                          : "text-white/15"
                      }`}
                    />
                  ))}
                </div>
                <span className="text-xs text-muted">
                  {formatReviewDate(review.createdAt)}
                </span>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-ivory/85">
                «{review.comment}»
              </p>

              <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-3 text-xs">
                <span className="font-semibold text-ivory">
                  {review.authorName}
                </span>
                <span className="text-gold">{review.serviceName}</span>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
