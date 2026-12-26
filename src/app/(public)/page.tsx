import Link from "next/link";
import {
  ArrowRight,
  Clock,
  Scissors,
  Send,
  ShieldCheck,
  Sparkles,
  Star,
} from "lucide-react";
import { BarberCard } from "@/components/public/BarberCard";
import { MapCard } from "@/components/public/MapCard";
import { ReviewsSlider } from "@/components/public/ReviewsSlider";
import { ADVANTAGES } from "@/data/mock-data";
import { formatDuration, formatPrice } from "@/lib/format";
import {
  getActiveBarbersFromDb,
  getCategoriesAndServicesFromDb,
  getPublishedReviewsFromDb,
  getShopInfoFromDb,
} from "@/lib/shop-data";

export default async function HomePage() {
  const [shopInfo, { services }, barbers, reviews] = await Promise.all([
    getShopInfoFromDb(),
    getCategoriesAndServicesFromDb(),
    getActiveBarbersFromDb(),
    getPublishedReviewsFromDb(10),
  ]);
  const popularServices = services.filter((s) => s.isPopular);

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-white/10">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-30"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1585747860715-2ba37e788b70?auto=format&fit=crop&w=1800&q=80')",
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-obsidian via-obsidian/90 to-obsidian/55" />
        <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-transparent to-obsidian/40" />

        <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8 lg:py-36">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-gold/35 bg-gold/10 px-4 py-1.5 text-xs font-medium uppercase tracking-[0.22em] text-gold-light">
              <Sparkles className="h-3.5 w-3.5" />
              Патриаршие • Малая Бронная, 24
            </div>

            <h1 className="mt-6 font-serif text-5xl font-semibold leading-[1.06] tracking-tight text-ivory sm:text-6xl lg:text-7xl">
              Точность кроя и{" "}
              <span className="text-gold">мужская эстетика</span> без компромиссов
            </h1>

            <p className="mt-6 max-w-xl text-base leading-relaxed text-ivory/75 sm:text-lg">
              {shopInfo.name} — камерный барбершоп с авторскими стрижками,
              королевским бритьём и мгновенной онлайн-записью на сайте или в
              Telegram.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              <Link
                href="/booking"
                className="inline-flex items-center gap-2.5 rounded-full bg-gold px-7 py-4 text-xs font-bold uppercase tracking-[0.18em] text-obsidian transition hover:bg-gold-light"
              >
                Записаться онлайн
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href={shopInfo.telegramUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2.5 rounded-full border border-white/20 bg-white/5 px-6 py-4 text-xs font-semibold uppercase tracking-[0.16em] text-ivory backdrop-blur-sm transition hover:border-gold/60 hover:text-gold"
              >
                <Send className="h-4 w-4 text-gold" />
                Запись в Telegram
              </a>
            </div>

            <div className="mt-12 grid max-w-lg grid-cols-3 gap-6 border-t border-white/10 pt-8">
              <div>
                <div className="flex items-center gap-1.5 font-serif text-3xl font-semibold text-gold">
                  4.95
                  <Star className="h-5 w-5 fill-gold text-gold" />
                </div>
                <p className="mt-1 text-xs text-muted">400+ отзывов гостей</p>
              </div>
              <div>
                <div className="font-serif text-3xl font-semibold text-ivory">
                  4–9 лет
                </div>
                <p className="mt-1 text-xs text-muted">Опыт мастеров</p>
              </div>
              <div>
                <div className="font-serif text-3xl font-semibold text-ivory">
                  10–22
                </div>
                <p className="mt-1 text-xs text-muted">Работаем ежедневно</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Популярные услуги */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.24em] text-gold">
              Меню услуг
            </span>
            <h2 className="mt-2 font-serif text-3xl font-semibold text-ivory sm:text-4xl">
              Популярные процедуры
            </h2>
          </div>
          <Link
            href="/services"
            className="inline-flex items-center gap-2 text-sm font-medium text-gold transition hover:text-gold-light"
          >
            Все услуги и цены
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {popularServices.map((service) => (
            <div
              key={service.id}
              className="group flex flex-col justify-between rounded-2xl border border-white/10 bg-charcoal p-6 transition hover:border-gold/40"
            >
              <div>
                <div className="flex items-start justify-between gap-4">
                  <h3 className="font-serif text-2xl font-semibold text-ivory group-hover:text-gold-light">
                    {service.name}
                  </h3>
                  <span className="shrink-0 text-lg font-semibold text-gold">
                    {formatPrice(service.priceRub)}
                  </span>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-muted">
                  {service.description}
                </p>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4">
                <span className="inline-flex items-center gap-1.5 text-xs text-ivory/70">
                  <Clock className="h-3.5 w-3.5 text-gold" />
                  {formatDuration(service.durationMin)}
                </span>
                <Link
                  href={`/booking?service=${service.slug}`}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-gold transition hover:text-gold-light"
                >
                  Записаться
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Мастера */}
      <section className="border-y border-white/10 bg-charcoal/40">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="text-xs font-semibold uppercase tracking-[0.24em] text-gold">
                Команда
              </span>
              <h2 className="mt-2 font-serif text-3xl font-semibold text-ivory sm:text-4xl">
                Наши барберы
              </h2>
            </div>
            <Link
              href="/barbers"
              className="inline-flex items-center gap-2 text-sm font-medium text-gold transition hover:text-gold-light"
            >
              Все мастера и портфолио
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {barbers.map((barber) => (
              <BarberCard key={barber.id} barber={barber} />
            ))}
          </div>
        </div>
      </section>

      {/* Отзывы */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <ReviewsSlider reviews={reviews} />
      </section>

      {/* Атмосфера и преимущества */}
      <section className="border-y border-white/10 bg-charcoal/50">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-6">
              <span className="text-xs font-semibold uppercase tracking-[0.24em] text-gold">
                Атмосфера и стандарты
              </span>
              <h2 className="font-serif text-3xl font-semibold leading-tight text-ivory sm:text-4xl">
                Больше, чем просто стрижка — ваше личное время
              </h2>
              <p className="text-sm leading-relaxed text-muted sm:text-base">
                Мы создали пространство, где тишина и внимание к деталям
                сочетаются с современным цифровым сервисом: никаких очередей,
                чёткий тайминг и напоминания в Telegram.
              </p>

              <div className="grid gap-4 pt-2 sm:grid-cols-2">
                {ADVANTAGES.map((item) => (
                  <div
                    key={item.title}
                    className="rounded-2xl border border-white/10 bg-obsidian/70 p-5"
                  >
                    <ShieldCheck className="h-5 w-5 text-gold" />
                    <h3 className="mt-3 text-sm font-semibold text-ivory">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-muted">
                      {item.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 lg:col-span-6">
              <div className="space-y-4">
                <div className="overflow-hidden rounded-2xl border border-white/10">
                  <img
                    src="https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=800&q=80"
                    alt="Работа барбера"
                    className="aspect-[3/4] w-full object-cover"
                  />
                </div>
                <div className="rounded-2xl border border-gold/25 bg-gold/10 p-5">
                  <Scissors className="h-5 w-5 text-gold" />
                  <p className="mt-2 font-serif text-xl text-ivory">
                    Косметика Reuzel, Morgan&apos;s и Depot
                  </p>
                </div>
              </div>
              <div className="space-y-4 pt-8">
                <div className="overflow-hidden rounded-2xl border border-white/10">
                  <img
                    src="https://images.unsplash.com/photo-1622286342621-4bd786c2447c?auto=format&fit=crop&w=800&q=80"
                    alt="Интерьер и инструменты"
                    className="aspect-[3/4] w-full object-cover"
                  />
                </div>
                <div className="overflow-hidden rounded-2xl border border-white/10">
                  <img
                    src="https://images.unsplash.com/photo-1593702288056-7927b442d0fa?auto=format&fit=crop&w=800&q=80"
                    alt="Королевское бритьё"
                    className="aspect-[4/3] w-full object-cover"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Контакты и карта */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <MapCard />
      </section>
    </div>
  );
}
