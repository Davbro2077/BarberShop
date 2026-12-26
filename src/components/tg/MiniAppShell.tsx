"use client";

import { useSearchParams } from "next/navigation";
import {
  CalendarCheck,
  CalendarClock,
  CheckCircle2,
  ChevronLeft,
  Clock,
  MapPin,
  Phone,
  RefreshCw,
  Scissors,
  Star,
  X,
  XCircle,
} from "lucide-react";
import { useMemo, useState } from "react";
import {
  BOOKING_STATUS_META,
  INITIAL_BOOKINGS,
  type MockBooking,
} from "@/data/admin-mock-data";
import {
  BARBERS,
  SERVICES,
  SHOP_INFO,
  getEffectiveServiceForBarber,
  getUpcomingDaysWithSlots,
} from "@/data/mock-data";
import { formatDuration, formatGrade, formatPrice } from "@/lib/format";

type TgTab = "book" | "my-bookings" | "contacts";

export function MiniAppShell() {
  const searchParams = useSearchParams();
  const initialAction = searchParams.get("action");
  const initialBookingId = searchParams.get("bookingId");

  const [tab, setTab] = useState<TgTab>(
    initialAction === "reschedule" ? "my-bookings" : "book",
  );

  // Локальное состояние записей клиента для интерактивного демо
  const [myBookings, setMyBookings] = useState<MockBooking[]>(() =>
    INITIAL_BOOKINGS.filter((b) =>
      ["bk-1", "bk-2", "bk-8"].includes(b.id),
    ),
  );

  // Визард записи внутри Mini App
  const [bookStep, setBookStep] = useState<1 | 2 | 3 | 4>(1);
  const [serviceSlug, setServiceSlug] = useState<string>("");
  const [barberSlug, setBarberSlug] = useState<string>("");
  const [dateStr, setDateStr] = useState<string>("");
  const [timeStr, setTimeStr] = useState<string>("");
  const [clientPhone, setClientPhone] = useState("+7 (916) 442-18-90");
  const [bookingSuccessMsg, setBookingSuccessMsg] = useState<string | null>(
    null,
  );

  // Модалки переноса, отмены и отзыва
  const [rescheduleTarget, setRescheduleTarget] = useState<MockBooking | null>(
    () =>
      initialAction === "reschedule" && initialBookingId
        ? INITIAL_BOOKINGS.find((b) => b.id === initialBookingId) ?? null
        : null,
  );
  const [rescheduleDate, setRescheduleDate] = useState<string>("");
  const [rescheduleTime, setRescheduleTime] = useState<string>("");

  const [cancelTarget, setCancelTarget] = useState<MockBooking | null>(null);

  const [reviewTarget, setReviewTarget] = useState<MockBooking | null>(null);
  const [reviewRating, setReviewRating] = useState<number>(5);
  const [reviewComment, setReviewComment] = useState<string>("");

  const selectedService = useMemo(
    () => SERVICES.find((s) => s.slug === serviceSlug) ?? null,
    [serviceSlug],
  );
  const selectedBarber = useMemo(
    () => BARBERS.find((b) => b.slug === barberSlug) ?? null,
    [barberSlug],
  );
  const effectivePrice = useMemo(() => {
    if (!selectedService) return null;
    return getEffectiveServiceForBarber(selectedService, selectedBarber);
  }, [selectedService, selectedBarber]);

  const upcomingDays = useMemo(
    () => getUpcomingDaysWithSlots(barberSlug || "any", 6),
    [barberSlug],
  );
  const activeDay =
    upcomingDays.find((d) => d.date === dateStr) ?? upcomingDays[0];

  const rescheduleDays = useMemo(
    () => getUpcomingDaysWithSlots(rescheduleTarget?.barberSlug ?? "any", 6),
    [rescheduleTarget],
  );
  const activeRescheduleDay =
    rescheduleDays.find((d) => d.date === rescheduleDate) ?? rescheduleDays[0];

  const handleConfirmNewBooking = () => {
    if (!selectedService || !selectedBarber || !activeDay || !timeStr || !effectivePrice) {
      return;
    }
    const newBooking: MockBooking = {
      id: `bk-tg-${Date.now()}`,
      code: `NB-${Math.floor(5000 + Math.random() * 4000)}`,
      barberSlug: selectedBarber.slug,
      barberName: selectedBarber.name,
      serviceSlug: selectedService.slug,
      serviceName: selectedService.name,
      clientName: "Вы (Telegram)",
      clientPhone,
      date: activeDay.date,
      dateLabel: `${activeDay.label} (${activeDay.weekday})`,
      time: timeStr,
      endTime: timeStr,
      durationMin: effectivePrice.durationMin,
      priceRub: effectivePrice.priceRub,
      status: "CONFIRMED",
      source: "TELEGRAM",
    };
    setMyBookings((prev) => [newBooking, ...prev]);
    setBookingSuccessMsg(
      `Запись ${newBooking.code} на ${newBooking.dateLabel}, ${newBooking.time} подтверждена!`,
    );
    setBookStep(1);
    setServiceSlug("");
    setBarberSlug("");
    setTimeStr("");
    setTab("my-bookings");
  };

  const handleApplyReschedule = () => {
    if (!rescheduleTarget || !activeRescheduleDay || !rescheduleTime) return;
    setMyBookings((prev) =>
      prev.map((b) =>
        b.id === rescheduleTarget.id
          ? {
              ...b,
              date: activeRescheduleDay.date,
              dateLabel: `${activeRescheduleDay.label} (${activeRescheduleDay.weekday})`,
              time: rescheduleTime,
              status: "CONFIRMED",
            }
          : b,
      ),
    );
    setBookingSuccessMsg(
      `Запись ${rescheduleTarget.code} перенесена на ${activeRescheduleDay.label}, ${rescheduleTime}.`,
    );
    setRescheduleTarget(null);
    setRescheduleTime("");
  };

  const handleConfirmCancel = () => {
    if (!cancelTarget) return;
    setMyBookings((prev) =>
      prev.map((b) =>
        b.id === cancelTarget.id ? { ...b, status: "CANCELLED" } : b,
      ),
    );
    setBookingSuccessMsg(`Запись ${cancelTarget.code} отменена.`);
    setCancelTarget(null);
  };

  const handleSubmitReview = () => {
    if (!reviewTarget) return;
    setMyBookings((prev) =>
      prev.map((b) =>
        b.id === reviewTarget.id ? { ...b, hasReview: true } : b,
      ),
    );
    setBookingSuccessMsg(
      `Спасибо за оценку ${reviewRating}★ для ${reviewTarget.barberName}!`,
    );
    setReviewTarget(null);
    setReviewComment("");
    setReviewRating(5);
  };

  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col border-x border-white/10 pb-24">
      {/* Компактная шапка Mini App */}
      <header
        className="sticky top-0 z-30 flex items-center justify-between border-b border-white/10 px-4 py-3.5 backdrop-blur-xl"
        style={{ backgroundColor: "var(--tg-secondary-bg, #111114)" }}
      >
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-full border border-gold/40 bg-gold/15 text-gold">
            <Scissors className="h-4 w-4" />
          </span>
          <div>
            <p className="font-serif text-base font-semibold tracking-wider">
              {SHOP_INFO.name}
            </p>
            <p
              className="text-[11px]"
              style={{ color: "var(--tg-hint, #9e9aa0)" }}
            >
              Telegram Mini App
            </p>
          </div>
        </div>
        <span className="rounded-full border border-gold/30 bg-gold/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-gold">
          Online 24/7
        </span>
      </header>

      {bookingSuccessMsg && (
        <div className="mx-4 mt-3 flex items-start justify-between gap-2 rounded-2xl border border-emerald-500/35 bg-emerald-500/15 px-3.5 py-3 text-xs text-emerald-200">
          <div className="flex items-start gap-2">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
            <span>{bookingSuccessMsg}</span>
          </div>
          <button
            type="button"
            onClick={() => setBookingSuccessMsg(null)}
            aria-label="Скрыть"
            className="text-emerald-300 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Контент вкладок */}
      <main className="flex-1 px-4 py-4">
        {tab === "book" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold">
                  Шаг {bookStep} из 4
                </p>
                <h1 className="font-serif text-2xl font-semibold">
                  {bookStep === 1 && "Выберите услугу"}
                  {bookStep === 2 && "Выберите мастера"}
                  {bookStep === 3 && "Дата и время"}
                  {bookStep === 4 && "Подтверждение"}
                </h1>
              </div>
              {bookStep > 1 && (
                <button
                  type="button"
                  onClick={() =>
                    setBookStep((prev) => Math.max(1, prev - 1) as 1 | 2 | 3 | 4)
                  }
                  className="inline-flex items-center gap-1 rounded-full border border-white/15 px-3 py-1.5 text-xs text-ivory/80"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  Назад
                </button>
              )}
            </div>

            {/* Прогресс бар */}
            <div className="grid grid-cols-4 gap-1.5">
              {[1, 2, 3, 4].map((s) => (
                <div
                  key={s}
                  className={`h-1 rounded-full ${
                    s <= bookStep ? "bg-gold" : "bg-white/15"
                  }`}
                />
              ))}
            </div>

            {bookStep === 1 && (
              <div className="space-y-2.5">
                {SERVICES.map((srv) => (
                  <button
                    key={srv.id}
                    type="button"
                    onClick={() => {
                      setServiceSlug(srv.slug);
                      setBookStep(2);
                    }}
                    className="flex w-full items-center justify-between gap-3 rounded-2xl border border-white/10 p-4 text-left transition active:scale-[0.99]"
                    style={{
                      backgroundColor: "var(--tg-secondary-bg, #111114)",
                    }}
                  >
                    <div className="min-w-0 flex-1">
                      <p className="font-medium">{srv.name}</p>
                      <p
                        className="mt-0.5 line-clamp-1 text-xs"
                        style={{ color: "var(--tg-hint, #9e9aa0)" }}
                      >
                        {srv.description}
                      </p>
                      <span className="mt-1.5 inline-flex items-center gap-1 text-[11px] text-gold">
                        <Clock className="h-3 w-3" />
                        {formatDuration(srv.durationMin)}
                      </span>
                    </div>
                    <span className="shrink-0 text-sm font-bold text-gold">
                      {formatPrice(srv.priceRub)}
                    </span>
                  </button>
                ))}
              </div>
            )}

            {bookStep === 2 && (
              <div className="space-y-2.5">
                {BARBERS.map((brb) => {
                  const eff = selectedService
                    ? getEffectiveServiceForBarber(selectedService, brb)
                    : null;
                  return (
                    <button
                      key={brb.id}
                      type="button"
                      onClick={() => {
                        setBarberSlug(brb.slug);
                        setBookStep(3);
                      }}
                      className="flex w-full items-center gap-3.5 rounded-2xl border border-white/10 p-3.5 text-left"
                      style={{
                        backgroundColor: "var(--tg-secondary-bg, #111114)",
                      }}
                    >
                      <img
                        src={brb.avatarUrl}
                        alt={brb.name}
                        className="h-14 w-14 rounded-full object-cover object-top"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className="truncate font-semibold">{brb.name}</p>
                          <span className="inline-flex items-center gap-1 text-xs text-gold">
                            <Star className="h-3 w-3 fill-gold" />
                            {brb.rating.toFixed(2)}
                          </span>
                        </div>
                        <p
                          className="text-xs"
                          style={{ color: "var(--tg-hint, #9e9aa0)" }}
                        >
                          {formatGrade(brb.grade)} • {brb.nextAvailableSlot.label}
                        </p>
                        {eff && (
                          <p className="mt-1 text-xs font-semibold text-gold">
                            {formatPrice(eff.priceRub)}
                          </p>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            {bookStep === 3 && (
              <div className="space-y-4">
                <div className="flex gap-2 overflow-x-auto pb-1">
                  {upcomingDays.map((day) => {
                    const isSelected = day.date === activeDay?.date;
                    return (
                      <button
                        key={day.date}
                        type="button"
                        onClick={() => {
                          setDateStr(day.date);
                          setTimeStr("");
                        }}
                        className={`flex shrink-0 flex-col items-center rounded-xl border px-3.5 py-2.5 text-xs transition ${
                          isSelected
                            ? "border-gold bg-gold/15 text-gold-light"
                            : "border-white/10 bg-charcoal text-ivory/80"
                        }`}
                      >
                        <span className="opacity-70">{day.weekday}</span>
                        <span className="mt-0.5 font-semibold">{day.label}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {activeDay?.slots.map((slot) => (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => {
                        setDateStr(activeDay.date);
                        setTimeStr(slot);
                        setBookStep(4);
                      }}
                      className="rounded-xl border border-white/15 bg-charcoal py-3 text-sm font-semibold transition active:scale-95 hover:border-gold hover:text-gold"
                    >
                      {slot}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {bookStep === 4 && selectedService && selectedBarber && activeDay && effectivePrice && (
              <div className="space-y-4">
                <div
                  className="space-y-2.5 rounded-2xl border border-white/10 p-4 text-sm"
                  style={{
                    backgroundColor: "var(--tg-secondary-bg, #111114)",
                  }}
                >
                  <div className="flex justify-between">
                    <span className="text-muted">Услуга</span>
                    <span className="font-medium">{selectedService.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted">Мастер</span>
                    <span className="font-medium">{selectedBarber.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted">Время</span>
                    <span className="font-semibold text-gold">
                      {activeDay.label}, {timeStr}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-white/10 pt-2.5 text-base">
                    <span>К оплате</span>
                    <span className="font-bold text-gold">
                      {formatPrice(effectivePrice.priceRub)}
                    </span>
                  </div>
                </div>

                <div>
                  <label className="text-xs text-muted">
                    Телефон для связи
                  </label>
                  <input
                    type="tel"
                    value={clientPhone}
                    onChange={(e) => setClientPhone(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-white/15 bg-obsidian px-4 py-3 text-sm text-ivory focus:border-gold focus:outline-none"
                  />
                </div>

                <button
                  type="button"
                  onClick={handleConfirmNewBooking}
                  className="w-full rounded-2xl py-4 text-xs font-bold uppercase tracking-[0.16em] transition"
                  style={{
                    backgroundColor: "var(--tg-button, #c9a25e)",
                    color: "var(--tg-button-text, #09090b)",
                  }}
                >
                  Подтвердить запись
                </button>
              </div>
            )}
          </div>
        )}

        {tab === "my-bookings" && (
          <div className="space-y-4">
            <h1 className="font-serif text-2xl font-semibold">Мои записи</h1>

            {myBookings.length === 0 ? (
              <div className="rounded-2xl border border-white/10 bg-charcoal p-6 text-center text-sm text-muted">
                У вас пока нет записей.
              </div>
            ) : (
              <div className="space-y-3">
                {myBookings.map((booking) => {
                  const statusMeta = BOOKING_STATUS_META[booking.status];
                  const canModify =
                    booking.status === "PENDING" ||
                    booking.status === "CONFIRMED";
                  const canReview =
                    booking.status === "COMPLETED" && !booking.hasReview;

                  return (
                    <article
                      key={booking.id}
                      className="rounded-2xl border border-white/10 p-4"
                      style={{
                        backgroundColor: "var(--tg-secondary-bg, #111114)",
                      }}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-muted">
                          {booking.code}
                        </span>
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${statusMeta.badgeClass}`}
                        >
                          {statusMeta.label}
                        </span>
                      </div>

                      <h2 className="mt-2 font-serif text-xl font-semibold">
                        {booking.serviceName}
                      </h2>
                      <p className="text-xs text-muted">
                        Мастер: {booking.barberName}
                      </p>

                      <div className="mt-3 flex items-center justify-between text-xs">
                        <span className="inline-flex items-center gap-1.5 font-semibold text-gold-light">
                          <CalendarClock className="h-3.5 w-3.5 text-gold" />
                          {booking.dateLabel}, {booking.time}
                        </span>
                        <span className="font-bold text-gold">
                          {formatPrice(booking.priceRub)}
                        </span>
                      </div>

                      {canModify && (
                        <div className="mt-4 grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setRescheduleTarget(booking);
                              setRescheduleDate("");
                              setRescheduleTime("");
                            }}
                            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-gold/40 bg-gold/10 py-2.5 text-xs font-semibold text-gold"
                          >
                            <RefreshCw className="h-3.5 w-3.5" />
                            Перенести
                          </button>
                          <button
                            type="button"
                            onClick={() => setCancelTarget(booking)}
                            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-red-500/30 bg-red-500/10 py-2.5 text-xs font-semibold text-red-300"
                          >
                            <XCircle className="h-3.5 w-3.5" />
                            Отменить
                          </button>
                        </div>
                      )}

                      {canReview && (
                        <button
                          type="button"
                          onClick={() => setReviewTarget(booking)}
                          className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-gold py-2.5 text-xs font-bold uppercase tracking-wider text-obsidian"
                        >
                          <Star className="h-3.5 w-3.5" />
                          Оценить визит
                        </button>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {tab === "contacts" && (
          <div className="space-y-4">
            <h1 className="font-serif text-2xl font-semibold">Контакты</h1>
            <div
              className="space-y-4 rounded-2xl border border-white/10 p-5 text-sm"
              style={{ backgroundColor: "var(--tg-secondary-bg, #111114)" }}
            >
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-gold" />
                <div>
                  <p className="font-medium">{SHOP_INFO.address}</p>
                  <p className="text-xs text-muted">{SHOP_INFO.metro}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Clock className="mt-0.5 h-5 w-5 shrink-0 text-gold" />
                <p>{SHOP_INFO.workHoursText}</p>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="mt-0.5 h-5 w-5 shrink-0 text-gold" />
                <a href={SHOP_INFO.phoneHref} className="text-gold underline">
                  {SHOP_INFO.phone}
                </a>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Нижняя навигация Mini App */}
      <nav
        className="fixed inset-x-0 bottom-0 z-30 mx-auto grid max-w-md grid-cols-3 border-t border-white/10 backdrop-blur-xl"
        style={{ backgroundColor: "var(--tg-secondary-bg, #111114)" }}
      >
        <button
          type="button"
          onClick={() => setTab("book")}
          className={`flex flex-col items-center gap-1 py-3 text-[11px] font-medium ${
            tab === "book" ? "text-gold" : "text-muted"
          }`}
        >
          <Scissors className="h-5 w-5" />
          Записаться
        </button>
        <button
          type="button"
          onClick={() => setTab("my-bookings")}
          className={`flex flex-col items-center gap-1 py-3 text-[11px] font-medium ${
            tab === "my-bookings" ? "text-gold" : "text-muted"
          }`}
        >
          <CalendarCheck className="h-5 w-5" />
          Мои записи
        </button>
        <button
          type="button"
          onClick={() => setTab("contacts")}
          className={`flex flex-col items-center gap-1 py-3 text-[11px] font-medium ${
            tab === "contacts" ? "text-gold" : "text-muted"
          }`}
        >
          <MapPin className="h-5 w-5" />
          Контакты
        </button>
      </nav>

      {/* Модалка переноса */}
      {rescheduleTarget && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-4 sm:items-center">
          <div className="w-full max-w-md rounded-3xl border border-white/15 bg-charcoal p-5">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-xl font-semibold">
                Перенос записи {rescheduleTarget.code}
              </h3>
              <button
                type="button"
                onClick={() => setRescheduleTarget(null)}
                className="text-muted hover:text-ivory"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="mt-1 text-xs text-muted">
              Мастер: {rescheduleTarget.barberName} •{" "}
              {rescheduleTarget.serviceName}
            </p>

            <div className="mt-4 flex gap-2 overflow-x-auto pb-1">
              {rescheduleDays.map((day) => (
                <button
                  key={day.date}
                  type="button"
                  onClick={() => {
                    setRescheduleDate(day.date);
                    setRescheduleTime("");
                  }}
                  className={`shrink-0 rounded-xl border px-3 py-2 text-xs ${
                    day.date === activeRescheduleDay?.date
                      ? "border-gold bg-gold/15 text-gold"
                      : "border-white/10 bg-obsidian text-ivory/80"
                  }`}
                >
                  {day.label}
                </button>
              ))}
            </div>

            <div className="mt-3 grid grid-cols-3 gap-2">
              {activeRescheduleDay?.slots.map((slot) => (
                <button
                  key={slot}
                  type="button"
                  onClick={() => {
                    setRescheduleDate(activeRescheduleDay.date);
                    setRescheduleTime(slot);
                  }}
                  className={`rounded-xl border py-2.5 text-xs font-semibold ${
                    rescheduleTime === slot
                      ? "border-gold bg-gold text-obsidian"
                      : "border-white/15 bg-obsidian text-ivory"
                  }`}
                >
                  {slot}
                </button>
              ))}
            </div>

            <button
              type="button"
              disabled={!rescheduleTime}
              onClick={handleApplyReschedule}
              className="mt-5 w-full rounded-xl bg-gold py-3 text-xs font-bold uppercase tracking-wider text-obsidian disabled:opacity-40"
            >
              Сохранить новое время
            </button>
          </div>
        </div>
      )}

      {/* Модалка отмены */}
      {cancelTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
          <div className="w-full max-w-sm rounded-3xl border border-white/15 bg-charcoal p-6 text-center">
            <h3 className="font-serif text-2xl font-semibold">
              Отменить запись?
            </h3>
            <p className="mt-2 text-xs text-muted">
              {cancelTarget.serviceName} у {cancelTarget.barberName} (
              {cancelTarget.dateLabel}, {cancelTarget.time}). Мастер получит
              уведомление об отмене.
            </p>
            <div className="mt-6 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setCancelTarget(null)}
                className="rounded-xl border border-white/15 py-2.5 text-xs font-semibold"
              >
                Оставить
              </button>
              <button
                type="button"
                onClick={handleConfirmCancel}
                className="rounded-xl bg-red-500/90 py-2.5 text-xs font-semibold text-white"
              >
                Да, отменить
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Модалка отзыва */}
      {reviewTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
          <div className="w-full max-w-sm rounded-3xl border border-white/15 bg-charcoal p-6">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-2xl font-semibold">
                Оцените визит
              </h3>
              <button
                type="button"
                onClick={() => setReviewTarget(null)}
                className="text-muted"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="mt-1 text-xs text-muted">
              {reviewTarget.barberName} • {reviewTarget.serviceName}
            </p>

            <div className="mt-5 flex justify-center gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setReviewRating(star)}
                  className="p-1"
                >
                  <Star
                    className={`h-8 w-8 ${
                      star <= reviewRating
                        ? "fill-gold text-gold"
                        : "text-white/20"
                    }`}
                  />
                </button>
              ))}
            </div>

            <textarea
              rows={3}
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)}
              placeholder="Поделитесь впечатлениями о стрижке и сервисе..."
              className="mt-4 w-full rounded-xl border border-white/15 bg-obsidian p-3 text-xs text-ivory placeholder:text-muted focus:border-gold focus:outline-none"
            />

            <button
              type="button"
              onClick={handleSubmitReview}
              className="mt-4 w-full rounded-xl bg-gold py-3 text-xs font-bold uppercase tracking-wider text-obsidian"
            >
              Отправить отзыв
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
