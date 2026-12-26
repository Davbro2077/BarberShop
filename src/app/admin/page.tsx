import Link from "next/link";
import {
  ArrowRight,
  CalendarCheck,
  Send,
  Star,
  Users,
  Wallet,
} from "lucide-react";
import {
  BOOKING_STATUS_META,
  INITIAL_BOOKINGS,
  INITIAL_CLIENTS,
} from "@/data/admin-mock-data";
import { BARBERS } from "@/data/mock-data";
import { formatGrade, formatPrice } from "@/lib/format";

export default function AdminDashboardPage() {
  const todayBookings = INITIAL_BOOKINGS.filter(
    (b) => b.date === "2026-12-26",
  );
  const todayRevenue = todayBookings
    .filter((b) => b.status !== "CANCELLED" && b.status !== "NO_SHOW")
    .reduce((sum, b) => sum + b.priceRub, 0);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-[0.22em] text-gold">
            Обзор барбершопа
          </span>
          <h1 className="mt-1 font-serif text-3xl font-semibold text-ivory sm:text-4xl">
            Дашборд администратора
          </h1>
        </div>
        <Link
          href="/admin/bookings"
          className="inline-flex items-center gap-2 rounded-full bg-gold px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-obsidian hover:bg-gold-light"
        >
          Открыть шахматку
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {/* Сводные KPI */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-white/10 bg-charcoal p-5">
          <div className="flex items-center justify-between text-xs text-muted">
            <span>Записей сегодня</span>
            <CalendarCheck className="h-4 w-4 text-gold" />
          </div>
          <p className="mt-3 font-serif text-3xl font-semibold text-ivory">
            {todayBookings.length}
          </p>
          <p className="mt-1 text-xs text-emerald-300">
            Все 4 мастера на смене
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-charcoal p-5">
          <div className="flex items-center justify-between text-xs text-muted">
            <span>Прогноз выручки (сегодня)</span>
            <Wallet className="h-4 w-4 text-gold" />
          </div>
          <p className="mt-3 font-serif text-3xl font-semibold text-gold">
            {formatPrice(todayRevenue)}
          </p>
          <p className="mt-1 text-xs text-muted">Средний чек 3 340 ₽</p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-charcoal p-5">
          <div className="flex items-center justify-between text-xs text-muted">
            <span>База клиентов</span>
            <Users className="h-4 w-4 text-gold" />
          </div>
          <p className="mt-3 font-serif text-3xl font-semibold text-ivory">
            {INITIAL_CLIENTS.length}
          </p>
          <p className="mt-1 text-xs text-muted">80% привязаны к Telegram</p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-charcoal p-5">
          <div className="flex items-center justify-between text-xs text-muted">
            <span>Средний рейтинг</span>
            <Star className="h-4 w-4 fill-gold text-gold" />
          </div>
          <p className="mt-3 font-serif text-3xl font-semibold text-ivory">
            4.95
          </p>
          <p className="mt-1 text-xs text-muted">407 опубликованных отзывов</p>
        </div>
      </div>

      {/* Загрузка всех мастеров */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-2xl font-semibold text-ivory">
            Загрузка мастеров сегодня
          </h2>
          <Link
            href="/admin/barbers"
            className="text-xs font-semibold uppercase tracking-wider text-gold hover:underline"
          >
            Управлять мастерами →
          </Link>
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {BARBERS.map((barber) => {
            const barberBookings = todayBookings.filter(
              (b) => b.barberSlug === barber.slug,
            );
            const rev = barberBookings.reduce((s, b) => s + b.priceRub, 0);
            return (
              <div
                key={barber.id}
                className="rounded-2xl border border-white/10 bg-charcoal p-5"
              >
                <div className="flex items-center gap-3">
                  <img
                    src={barber.avatarUrl}
                    alt={barber.name}
                    className="h-12 w-12 rounded-full object-cover object-top"
                  />
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-ivory">
                      {barber.name}
                    </p>
                    <p className="text-xs text-muted">
                      {formatGrade(barber.grade)}
                    </p>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-2 rounded-xl border border-white/10 bg-obsidian/70 p-3 text-xs">
                  <div>
                    <p className="text-muted">Визитов</p>
                    <p className="mt-0.5 text-base font-bold text-ivory">
                      {barberBookings.length}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted">Выручка</p>
                    <p className="mt-0.5 text-base font-bold text-gold">
                      {formatPrice(rev)}
                    </p>
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between text-[11px]">
                  <span className="inline-flex items-center gap-1 text-emerald-300">
                    <Send className="h-3 w-3" />
                    Telegram подключён
                  </span>
                  <span className="text-gold">★ {barber.rating.toFixed(2)}</span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Последние записи */}
      <section className="rounded-3xl border border-white/10 bg-charcoal p-6">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-2xl font-semibold text-ivory">
            Ближайшие визиты всех мастеров
          </h2>
          <Link
            href="/admin/bookings"
            className="text-xs font-semibold uppercase tracking-wider text-gold hover:underline"
          >
            Все записи →
          </Link>
        </div>

        <div className="mt-5 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-white/10 text-muted">
                <th className="pb-3 pr-4">Время</th>
                <th className="pb-3 pr-4">Мастер</th>
                <th className="pb-3 pr-4">Клиент</th>
                <th className="pb-3 pr-4">Услуга</th>
                <th className="pb-3 pr-4">Сумма</th>
                <th className="pb-3">Статус</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {todayBookings.map((bk) => {
                const meta = BOOKING_STATUS_META[bk.status];
                return (
                  <tr key={bk.id} className="hover:bg-white/[0.02]">
                    <td className="py-3.5 pr-4 font-semibold text-gold">
                      {bk.time}
                    </td>
                    <td className="py-3.5 pr-4 text-ivory">{bk.barberName}</td>
                    <td className="py-3.5 pr-4">
                      <p className="font-medium text-ivory">{bk.clientName}</p>
                      <p className="text-[11px] text-muted">{bk.clientPhone}</p>
                    </td>
                    <td className="py-3.5 pr-4 text-ivory/85">
                      {bk.serviceName}
                    </td>
                    <td className="py-3.5 pr-4 font-semibold text-ivory">
                      {formatPrice(bk.priceRub)}
                    </td>
                    <td className="py-3.5">
                      <span
                        className={`inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${meta.badgeClass}`}
                      >
                        {meta.label}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
