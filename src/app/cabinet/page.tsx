"use client";

import {
  CalendarCheck,
  CheckCircle2,
  Clock,
  Phone,
  Send,
  Star,
  Wallet,
} from "lucide-react";
import { useEffect, useState } from "react";
import {
  BOOKING_SOURCE_LABELS,
  BOOKING_STATUS_META,
  INITIAL_BOOKINGS,
  type BookingStatus,
  type MockBooking,
} from "@/data/admin-mock-data";
import { formatDuration, formatPrice } from "@/lib/format";

const CURRENT_BARBER_SLUG = "artem-volkov";

export default function CabinetBookingsPage() {
  const [bookings, setBookings] = useState<MockBooking[]>(() =>
    INITIAL_BOOKINGS.filter((b) => b.barberSlug === CURRENT_BARBER_SLUG),
  );
  const [statusFilter, setStatusFilter] = useState<BookingStatus | "ALL">(
    "ALL",
  );
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/cabinet/bookings")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && Array.isArray(data.bookings) && data.bookings.length > 0) {
          setBookings(data.bookings);
        }
      })
      .catch(() => {});
  }, []);

  const visibleBookings =
    statusFilter === "ALL"
      ? bookings
      : bookings.filter((b) => b.status === statusFilter);

  const updateStatus = async (id: string, nextStatus: BookingStatus) => {
    setBookings((prev) =>
      prev.map((b) => (b.id === id ? { ...b, status: nextStatus } : b)),
    );
    await fetch(`/api/cabinet/bookings/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    }).catch(() => {});
    const meta = BOOKING_STATUS_META[nextStatus];
    setToast(
      nextStatus === "COMPLETED"
        ? `Запись переведена в статус «${meta.label}». Клиенту запланирован запрос отзыва в Telegram.`
        : `Статус записи обновлён: «${meta.label}».`,
    );
  };

  const todayRevenue = bookings
    .filter((b) => b.status !== "CANCELLED" && b.status !== "NO_SHOW")
    .reduce((sum, b) => sum + b.priceRub, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-[0.22em] text-gold">
            Личный кабинет мастера
          </span>
          <h1 className="mt-1 font-serif text-3xl font-semibold text-ivory sm:text-4xl">
            Мои записи
          </h1>
        </div>
        <span className="rounded-full border border-emerald-500/35 bg-emerald-500/15 px-3.5 py-1.5 text-xs font-medium text-emerald-300">
          Telegram-уведомления активны
        </span>
      </div>

      {/* KPI */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-white/10 bg-charcoal p-5">
          <div className="flex items-center justify-between text-xs text-muted">
            <span>Записей сегодня</span>
            <CalendarCheck className="h-4 w-4 text-gold" />
          </div>
          <p className="mt-3 font-serif text-3xl font-semibold text-ivory">
            {bookings.length}
          </p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-charcoal p-5">
          <div className="flex items-center justify-between text-xs text-muted">
            <span>Подтверждено / завершено</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          </div>
          <p className="mt-3 font-serif text-3xl font-semibold text-ivory">
            {
              bookings.filter(
                (b) => b.status === "CONFIRMED" || b.status === "COMPLETED",
              ).length
            }
          </p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-charcoal p-5">
          <div className="flex items-center justify-between text-xs text-muted">
            <span>План выручки</span>
            <Wallet className="h-4 w-4 text-gold" />
          </div>
          <p className="mt-3 font-serif text-3xl font-semibold text-gold">
            {formatPrice(todayRevenue)}
          </p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-charcoal p-5">
          <div className="flex items-center justify-between text-xs text-muted">
            <span>Мой рейтинг</span>
            <Star className="h-4 w-4 fill-gold text-gold" />
          </div>
          <p className="mt-3 font-serif text-3xl font-semibold text-ivory">
            4.98
          </p>
        </div>
      </div>

      {toast && (
        <div className="rounded-2xl border border-gold/35 bg-gold/10 px-4 py-3 text-xs text-gold-light">
          {toast}
        </div>
      )}

      {/* Фильтр статусов */}
      <div className="flex flex-wrap gap-2">
        {(
          ["ALL", "PENDING", "CONFIRMED", "COMPLETED", "CANCELLED"] as const
        ).map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setStatusFilter(st)}
            className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
              statusFilter === st
                ? "bg-gold text-obsidian"
                : "border border-white/15 bg-charcoal text-ivory/80 hover:border-gold/50"
            }`}
          >
            {st === "ALL" ? "Все" : BOOKING_STATUS_META[st].label}
          </button>
        ))}
      </div>

      {/* Список записей */}
      <div className="space-y-3">
        {visibleBookings.map((booking) => {
          const meta = BOOKING_STATUS_META[booking.status];
          return (
            <div
              key={booking.id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-white/10 bg-charcoal p-5 lg:flex-row lg:items-center"
            >
              <div className="flex items-start gap-4">
                <div className="flex w-20 shrink-0 flex-col items-center rounded-xl border border-gold/25 bg-obsidian py-2.5 text-center">
                  <span className="text-lg font-bold text-gold">
                    {booking.time}
                  </span>
                  <span className="text-[11px] text-muted">
                    до {booking.endTime}
                  </span>
                </div>

                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-serif text-xl font-semibold text-ivory">
                      {booking.serviceName}
                    </span>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${meta.badgeClass}`}
                    >
                      {meta.label}
                    </span>
                    <span className="rounded-md border border-white/10 bg-obsidian px-2 py-0.5 text-[10px] text-muted">
                      {BOOKING_SOURCE_LABELS[booking.source]}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-4 text-xs text-ivory/80">
                    <span className="font-medium">{booking.clientName}</span>
                    <span className="inline-flex items-center gap-1 text-muted">
                      <Phone className="h-3.5 w-3.5 text-gold" />
                      {booking.clientPhone}
                    </span>
                    {booking.clientTelegram && (
                      <span className="inline-flex items-center gap-1 text-gold">
                        <Send className="h-3 w-3" />
                        {booking.clientTelegram}
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1 text-muted">
                      <Clock className="h-3.5 w-3.5" />
                      {formatDuration(booking.durationMin)} •{" "}
                      {formatPrice(booking.priceRub)}
                    </span>
                  </div>

                  {booking.comment && (
                    <p className="text-xs italic text-muted">
                      Комментарий: «{booking.comment}»
                    </p>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {booking.status === "PENDING" && (
                  <button
                    type="button"
                    onClick={() => updateStatus(booking.id, "CONFIRMED")}
                    className="rounded-xl border border-emerald-500/35 bg-emerald-500/15 px-3.5 py-2 text-xs font-semibold text-emerald-300 transition hover:bg-emerald-500/25"
                  >
                    Подтвердить
                  </button>
                )}
                {(booking.status === "PENDING" ||
                  booking.status === "CONFIRMED") && (
                  <>
                    <button
                      type="button"
                      onClick={() => updateStatus(booking.id, "COMPLETED")}
                      className="rounded-xl bg-gold px-3.5 py-2 text-xs font-bold text-obsidian transition hover:bg-gold-light"
                    >
                      Завершить визит
                    </button>
                    <button
                      type="button"
                      onClick={() => updateStatus(booking.id, "NO_SHOW")}
                      className="rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-medium text-muted hover:text-ivory"
                    >
                      Неявка
                    </button>
                    <button
                      type="button"
                      onClick={() => updateStatus(booking.id, "CANCELLED")}
                      className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs font-medium text-red-300"
                    >
                      Отменить
                    </button>
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
