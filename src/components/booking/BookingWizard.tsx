"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  CheckCircle2,
  Clock,
  Scissors,
  Send,
  Sparkles,
  Star,
  User,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import {
  BARBERS,
  SERVICE_CATEGORIES,
  SERVICES,
  SHOP_INFO,
  getEffectiveServiceForBarber,
  getUpcomingDaysWithSlots,
} from "@/data/mock-data";
import {
  formatDuration,
  formatExperience,
  formatGrade,
  formatPrice,
} from "@/lib/format";

const STEPS = [
  { id: 1, title: "Услуга" },
  { id: 2, title: "Мастер" },
  { id: 3, title: "Дата и время" },
  { id: 4, title: "Контакты" },
  { id: 5, title: "Подтверждение" },
] as const;

interface ConfirmedBooking {
  code: string;
  telegramDeepLink: string;
  serviceName: string;
  barberName: string;
  dateLabel: string;
  time: string;
  priceRub: number;
  durationMin: number;
  clientName: string;
  clientPhone: string;
}

export function BookingWizard() {
  const searchParams = useSearchParams();

  const initialServiceParam = searchParams.get("service");
  const initialBarberParam = searchParams.get("barber");
  const initialDateParam = searchParams.get("date");
  const initialTimeParam = searchParams.get("time");

  const validInitialService = SERVICES.find(
    (s) => s.slug === initialServiceParam,
  );
  const validInitialBarber = BARBERS.find(
    (b) => b.slug === initialBarberParam,
  );

  const [step, setStep] = useState<number>(() => {
    if (validInitialService && validInitialBarber && initialDateParam && initialTimeParam) {
      return 4;
    }
    if (validInitialService && validInitialBarber) return 3;
    if (validInitialService) return 2;
    return 1;
  });

  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [selectedServiceSlug, setSelectedServiceSlug] = useState<string>(
    validInitialService?.slug ?? "",
  );
  const [selectedBarberSlug, setSelectedBarberSlug] = useState<string>(
    validInitialBarber?.slug ?? "",
  );
  const [selectedDate, setSelectedDate] = useState<string>(
    initialDateParam ?? "",
  );
  const [selectedTime, setSelectedTime] = useState<string>(
    initialTimeParam ?? "",
  );

  const [clientName, setClientName] = useState("");
  const [clientPhone, setClientPhone] = useState("");
  const [comment, setComment] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [liveSlots, setLiveSlots] = useState<string[] | null>(null);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [confirmed, setConfirmed] = useState<ConfirmedBooking | null>(null);

  const selectedService = useMemo(
    () => SERVICES.find((s) => s.slug === selectedServiceSlug) ?? null,
    [selectedServiceSlug],
  );

  const selectedBarber = useMemo(
    () =>
      selectedBarberSlug === "any"
        ? null
        : BARBERS.find((b) => b.slug === selectedBarberSlug) ?? null,
    [selectedBarberSlug],
  );

  const effectivePricing = useMemo(() => {
    if (!selectedService) return null;
    return getEffectiveServiceForBarber(selectedService, selectedBarber);
  }, [selectedService, selectedBarber]);

  const upcomingDays = useMemo(
    () =>
      getUpcomingDaysWithSlots(
        selectedBarberSlug === "any" || !selectedBarberSlug
          ? "any"
          : selectedBarberSlug,
        7,
      ),
    [selectedBarberSlug],
  );

  const activeDay =
    upcomingDays.find((d) => d.date === selectedDate) ?? upcomingDays[0];

  // Загружаем актуальные слоты с сервера при выборе даты/услуги/мастера
  useEffect(() => {
    if (!activeDay?.date || !selectedServiceSlug) return;
    let cancelled = false;
    setLoadingSlots(true);
    const params = new URLSearchParams({
      service: selectedServiceSlug,
      barber: selectedBarberSlug || "any",
      date: activeDay.date,
    });
    fetch(`/api/slots?${params.toString()}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled) return;
        if (data && Array.isArray(data.slots)) {
          setLiveSlots(
            data.slots.map((s: { time: string }) => s.time),
          );
        } else {
          setLiveSlots(null);
        }
      })
      .catch(() => {
        if (!cancelled) setLiveSlots(null);
      })
      .finally(() => {
        if (!cancelled) setLoadingSlots(false);
      });
    return () => {
      cancelled = true;
    };
  }, [activeDay?.date, selectedServiceSlug, selectedBarberSlug]);

  const displayedSlots = liveSlots ?? activeDay?.slots ?? [];

  const filteredServices =
    activeCategory === "all"
      ? SERVICES
      : SERVICES.filter((s) => s.categorySlug === activeCategory);

  const handleSelectService = (slug: string) => {
    setSelectedServiceSlug(slug);
    if (selectedBarberSlug) {
      setStep(3);
    } else {
      setStep(2);
    }
  };

  const handleSelectBarber = (slug: string) => {
    setSelectedBarberSlug(slug);
    setSelectedTime("");
    setStep(3);
  };

  const handleSelectSlot = (date: string, time: string) => {
    setSelectedDate(date);
    setSelectedTime(time);
    setStep(4);
  };

  const handleContinueToConfirm = () => {
    const trimmedName = clientName.trim();
    const digits = clientPhone.replace(/\D/g, "");
    if (trimmedName.length < 2) {
      setFormError("Пожалуйста, укажите ваше имя (минимум 2 символа).");
      return;
    }
    if (digits.length < 10) {
      setFormError("Введите корректный номер телефона для связи.");
      return;
    }
    setFormError(null);
    setStep(5);
  };

  const handleSubmitBooking = async () => {
    if (!selectedService || !effectivePricing || !activeDay || !selectedTime) {
      return;
    }
    setSubmitError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serviceSlug: selectedService.slug,
          barberSlug: selectedBarberSlug || "any",
          date: activeDay.date,
          time: selectedTime,
          clientName: clientName.trim(),
          clientPhone: clientPhone.trim(),
          comment: comment.trim() || undefined,
          source: "SITE",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSubmitError(data.error ?? "Не удалось создать запись");
        return;
      }

      setConfirmed({
        code: data.booking.code,
        telegramDeepLink: data.telegramDeepLink,
        serviceName: data.booking.serviceName,
        barberName: data.booking.barberName,
        dateLabel: `${activeDay.label} (${activeDay.weekday})`,
        time: selectedTime,
        priceRub: data.booking.priceRub,
        durationMin: data.booking.durationMin,
        clientName: data.booking.clientName,
        clientPhone: data.booking.clientPhone,
      });
    } catch {
      setSubmitError("Ошибка сети. Попробуйте ещё раз.");
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmed) {
    const telegramDeepLink = confirmed.telegramDeepLink;

    return (
      <div className="mx-auto max-w-2xl rounded-3xl border border-gold/35 bg-charcoal p-7 sm:p-10">
        <div className="flex flex-col items-center text-center">
          <span className="flex h-16 w-16 items-center justify-center rounded-full border border-gold/40 bg-gold/15 text-gold">
            <CheckCircle2 className="h-9 w-9" />
          </span>
          <span className="mt-4 rounded-full border border-white/10 bg-obsidian px-3.5 py-1 text-xs font-semibold uppercase tracking-widest text-gold">
            Запись {confirmed.code}
          </span>
          <h2 className="mt-3 font-serif text-3xl font-semibold text-ivory sm:text-4xl">
            Вы успешно записаны!
          </h2>
          <p className="mt-2 text-sm text-muted">
            Ждём вас в {SHOP_INFO.name} по адресу {SHOP_INFO.address}.
          </p>
        </div>

        <div className="mt-8 space-y-3 rounded-2xl border border-white/10 bg-obsidian/80 p-5 text-sm">
          <div className="flex justify-between gap-4 border-b border-white/10 pb-3">
            <span className="text-muted">Услуга</span>
            <span className="text-right font-medium text-ivory">
              {confirmed.serviceName} ({formatDuration(confirmed.durationMin)})
            </span>
          </div>
          <div className="flex justify-between gap-4 border-b border-white/10 pb-3">
            <span className="text-muted">Мастер</span>
            <span className="text-right font-medium text-ivory">
              {confirmed.barberName}
            </span>
          </div>
          <div className="flex justify-between gap-4 border-b border-white/10 pb-3">
            <span className="text-muted">Дата и время</span>
            <span className="text-right font-semibold text-gold-light">
              {confirmed.dateLabel}, {confirmed.time}
            </span>
          </div>
          <div className="flex justify-between gap-4 border-b border-white/10 pb-3">
            <span className="text-muted">Клиент</span>
            <span className="text-right font-medium text-ivory">
              {confirmed.clientName}, {confirmed.clientPhone}
            </span>
          </div>
          <div className="flex justify-between gap-4 pt-1 text-base">
            <span className="font-medium text-ivory">К оплате на месте</span>
            <span className="font-bold text-gold">
              {formatPrice(confirmed.priceRub)}
            </span>
          </div>
        </div>

        {/* Кнопка привязки к Telegram */}
        <div className="mt-7 rounded-2xl border border-gold/30 bg-gold/10 p-5 text-center">
          <p className="text-sm font-medium text-ivory">
            Подключите Telegram-бота, чтобы получить напоминание за 24 часа и 1
            час до визита, а также управлять записью в один клик
          </p>
          <a
            href={telegramDeepLink}
            target="_blank"
            rel="noreferrer"
            className="mt-4 inline-flex w-full items-center justify-center gap-2.5 rounded-full bg-gold px-6 py-4 text-xs font-bold uppercase tracking-[0.16em] text-obsidian transition hover:bg-gold-light sm:w-auto"
          >
            <Send className="h-4 w-4" />
            Получать напоминания в Telegram
          </a>
          <p className="mt-2.5 break-all text-[11px] text-muted">
            Ссылка привязки: {telegramDeepLink}
          </p>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-4">
          <Link
            href="/"
            className="text-xs font-semibold uppercase tracking-wider text-muted transition hover:text-gold"
          >
            Вернуться на главную
          </Link>
          <button
            type="button"
            onClick={() => {
              setConfirmed(null);
              setStep(1);
              setSelectedTime("");
            }}
            className="text-xs font-semibold uppercase tracking-wider text-gold transition hover:underline"
          >
            Создать ещё одну запись
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      {/* Основная область шагов */}
      <div className="lg:col-span-8">
        {/* Индикатор шагов */}
        <ol className="mb-8 grid grid-cols-5 gap-2">
          {STEPS.map((s) => {
            const isCompleted = step > s.id;
            const isCurrent = step === s.id;
            const canJump = isCompleted;
            return (
              <li key={s.id}>
                <button
                  type="button"
                  disabled={!canJump}
                  onClick={() => canJump && setStep(s.id)}
                  className={`flex w-full flex-col items-center rounded-xl border px-2 py-3 text-center transition ${
                    isCurrent
                      ? "border-gold bg-gold/15 text-gold-light"
                      : isCompleted
                        ? "border-gold/30 bg-charcoal text-ivory hover:border-gold"
                        : "border-white/10 bg-charcoal/50 text-muted"
                  }`}
                >
                  <span
                    className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${
                      isCurrent
                        ? "bg-gold text-obsidian"
                        : isCompleted
                          ? "bg-gold/25 text-gold"
                          : "bg-white/10 text-muted"
                    }`}
                  >
                    {isCompleted ? <Check className="h-3.5 w-3.5" /> : s.id}
                  </span>
                  <span className="mt-1.5 hidden text-[11px] font-medium sm:block">
                    {s.title}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>

        {/* Шаг 1: Услуга */}
        {step === 1 && (
          <div className="space-y-5 rounded-3xl border border-white/10 bg-charcoal p-6 sm:p-8">
            <div>
              <h2 className="font-serif text-2xl font-semibold text-ivory sm:text-3xl">
                1. Выберите услугу
              </h2>
              <p className="mt-1 text-sm text-muted">
                {selectedBarber
                  ? `Цены показаны для мастера ${selectedBarber.name}`
                  : "Показаны базовые цены барбершопа"}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setActiveCategory("all")}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold uppercase tracking-wider transition ${
                  activeCategory === "all"
                    ? "bg-gold text-obsidian"
                    : "border border-white/15 bg-obsidian text-ivory/80 hover:border-gold/50"
                }`}
              >
                Все
              </button>
              {SERVICE_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveCategory(cat.slug)}
                  className={`rounded-full px-4 py-1.5 text-xs font-semibold uppercase tracking-wider transition ${
                    activeCategory === cat.slug
                      ? "bg-gold text-obsidian"
                      : "border border-white/15 bg-obsidian text-ivory/80 hover:border-gold/50"
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {filteredServices.map((service) => {
                const eff = getEffectiveServiceForBarber(
                  service,
                  selectedBarber,
                );
                const isSelected = selectedServiceSlug === service.slug;
                return (
                  <button
                    key={service.id}
                    type="button"
                    onClick={() => handleSelectService(service.slug)}
                    className={`flex flex-col justify-between rounded-2xl border p-4 text-left transition ${
                      isSelected
                        ? "border-gold bg-gold/10"
                        : "border-white/10 bg-obsidian/70 hover:border-gold/45"
                    }`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <span className="font-serif text-xl font-semibold text-ivory">
                          {service.name}
                        </span>
                        <span className="shrink-0 text-sm font-bold text-gold">
                          {formatPrice(eff.priceRub)}
                        </span>
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-muted">
                        {service.description}
                      </p>
                    </div>
                    <div className="mt-4 flex items-center justify-between text-xs text-ivory/70">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5 text-gold" />
                        {formatDuration(eff.durationMin)}
                      </span>
                      <span className="font-semibold text-gold">Выбрать →</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Шаг 2: Мастер */}
        {step === 2 && (
          <div className="space-y-5 rounded-3xl border border-white/10 bg-charcoal p-6 sm:p-8">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="font-serif text-2xl font-semibold text-ivory sm:text-3xl">
                  2. Выберите мастера
                </h2>
                <p className="mt-1 text-sm text-muted">
                  Можно выбрать конкретного барбера или любого свободного
                </p>
              </div>
              <button
                type="button"
                onClick={() => setStep(1)}
                className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-muted hover:text-gold"
              >
                <ArrowLeft className="h-4 w-4" />
                Назад
              </button>
            </div>

            <button
              type="button"
              onClick={() => handleSelectBarber("any")}
              className={`flex w-full items-center justify-between rounded-2xl border p-4 text-left transition ${
                selectedBarberSlug === "any"
                  ? "border-gold bg-gold/10"
                  : "border-white/15 bg-obsidian/70 hover:border-gold/50"
              }`}
            >
              <div className="flex items-center gap-4">
                <span className="flex h-14 w-14 items-center justify-center rounded-full border border-gold/40 bg-gold/10 text-gold">
                  <Sparkles className="h-6 w-6" />
                </span>
                <div>
                  <p className="font-serif text-xl font-semibold text-ivory">
                    Любой свободный мастер
                  </p>
                  <p className="text-xs text-muted">
                    Покажем максимум доступных слотов на удобное время
                  </p>
                </div>
              </div>
              <ArrowRight className="h-5 w-5 text-gold" />
            </button>

            <div className="grid gap-4 sm:grid-cols-2">
              {BARBERS.map((barber) => {
                const eff = selectedService
                  ? getEffectiveServiceForBarber(selectedService, barber)
                  : null;
                const isSelected = selectedBarberSlug === barber.slug;
                return (
                  <button
                    key={barber.id}
                    type="button"
                    onClick={() => handleSelectBarber(barber.slug)}
                    className={`flex items-center gap-4 rounded-2xl border p-4 text-left transition ${
                      isSelected
                        ? "border-gold bg-gold/10"
                        : "border-white/10 bg-obsidian/70 hover:border-gold/45"
                    }`}
                  >
                    <img
                      src={barber.avatarUrl}
                      alt={barber.name}
                      className="h-16 w-16 shrink-0 rounded-full object-cover object-top ring-1 ring-white/15"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate font-serif text-xl font-semibold text-ivory">
                          {barber.name}
                        </p>
                        <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-gold">
                          <Star className="h-3.5 w-3.5 fill-gold" />
                          {barber.rating.toFixed(2)}
                        </span>
                      </div>
                      <p className="text-xs text-muted">
                        {formatGrade(barber.grade)} •{" "}
                        {formatExperience(barber.experienceYears)}
                      </p>
                      <div className="mt-2 flex items-center justify-between text-xs">
                        <span className="text-ivory/75">
                          {barber.nextAvailableSlot.label}
                        </span>
                        {eff && (
                          <span className="font-semibold text-gold">
                            {formatPrice(eff.priceRub)}
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Шаг 3: Дата и слоты */}
        {step === 3 && (
          <div className="space-y-6 rounded-3xl border border-white/10 bg-charcoal p-6 sm:p-8">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="font-serif text-2xl font-semibold text-ivory sm:text-3xl">
                  3. Выберите дату и время
                </h2>
                <p className="mt-1 text-sm text-muted">
                  Доступные слоты с учётом длительности услуги
                </p>
              </div>
              <button
                type="button"
                onClick={() => setStep(2)}
                className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-muted hover:text-gold"
              >
                <ArrowLeft className="h-4 w-4" />
                Назад
              </button>
            </div>

            <div className="flex gap-2.5 overflow-x-auto pb-2">
              {upcomingDays.map((day) => {
                const isSelected = day.date === activeDay?.date;
                return (
                  <button
                    key={day.date}
                    type="button"
                    onClick={() => {
                      setSelectedDate(day.date);
                      setSelectedTime("");
                    }}
                    className={`flex shrink-0 flex-col items-center rounded-xl border px-4 py-3 text-center transition ${
                      isSelected
                        ? "border-gold bg-gold/15 text-gold-light"
                        : "border-white/10 bg-obsidian/70 text-ivory/80 hover:border-white/25"
                    }`}
                  >
                    <span className="text-[11px] uppercase tracking-wider opacity-75">
                      {day.weekday}
                    </span>
                    <span className="mt-0.5 text-sm font-semibold">
                      {day.label}
                    </span>
                    <span className="mt-0.5 text-[10px] text-muted">
                      {day.slots.length} окон
                    </span>
                  </button>
                );
              })}
            </div>

            <div>
              <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-muted">
                Свободное время на {activeDay?.label}
              </p>
              {loadingSlots ? (
                <p className="rounded-xl border border-white/10 bg-obsidian/60 p-4 text-sm text-muted">
                  Проверяем доступные окна...
                </p>
              ) : activeDay && displayedSlots.length > 0 ? (
                <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-5">
                  {displayedSlots.map((slot) => {
                    const isSelected =
                      selectedDate === activeDay.date && selectedTime === slot;
                    return (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => handleSelectSlot(activeDay.date, slot)}
                        className={`rounded-xl border px-3 py-3 text-sm font-semibold transition ${
                          isSelected
                            ? "border-gold bg-gold text-obsidian"
                            : "border-white/15 bg-obsidian text-ivory hover:border-gold hover:text-gold"
                        }`}
                      >
                        {slot}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <p className="rounded-xl border border-white/10 bg-obsidian/60 p-4 text-sm text-muted">
                  На этот день свободных окон нет. Выберите другую дату.
                </p>
              )}
            </div>
          </div>
        )}

        {/* Шаг 4: Данные клиента */}
        {step === 4 && (
          <div className="space-y-6 rounded-3xl border border-white/10 bg-charcoal p-6 sm:p-8">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="font-serif text-2xl font-semibold text-ivory sm:text-3xl">
                  4. Ваши контактные данные
                </h2>
                <p className="mt-1 text-sm text-muted">
                  Регистрация не нужна — только имя и телефон для связи
                </p>
              </div>
              <button
                type="button"
                onClick={() => setStep(3)}
                className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-muted hover:text-gold"
              >
                <ArrowLeft className="h-4 w-4" />
                Назад
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label
                  htmlFor="booking-name"
                  className="block text-xs font-semibold uppercase tracking-wider text-ivory/80"
                >
                  Ваше имя *
                </label>
                <input
                  id="booking-name"
                  type="text"
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="Например, Александр"
                  className="mt-2 w-full rounded-xl border border-white/15 bg-obsidian px-4 py-3.5 text-sm text-ivory placeholder:text-muted focus:border-gold focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="booking-phone"
                  className="block text-xs font-semibold uppercase tracking-wider text-ivory/80"
                >
                  Телефон *
                </label>
                <input
                  id="booking-phone"
                  type="tel"
                  value={clientPhone}
                  onChange={(e) => setClientPhone(e.target.value)}
                  placeholder="+7 (999) 123-45-67"
                  className="mt-2 w-full rounded-xl border border-white/15 bg-obsidian px-4 py-3.5 text-sm text-ivory placeholder:text-muted focus:border-gold focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="booking-comment"
                  className="block text-xs font-semibold uppercase tracking-wider text-ivory/80"
                >
                  Комментарий мастеру (необязательно)
                </label>
                <textarea
                  id="booking-comment"
                  rows={3}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Пожелания по стрижке, бороде или напитку..."
                  className="mt-2 w-full rounded-xl border border-white/15 bg-obsidian px-4 py-3 text-sm text-ivory placeholder:text-muted focus:border-gold focus:outline-none"
                />
              </div>

              {formError && (
                <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs text-red-300">
                  {formError}
                </p>
              )}

              <button
                type="button"
                onClick={handleContinueToConfirm}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-gold px-6 py-4 text-xs font-bold uppercase tracking-[0.16em] text-obsidian transition hover:bg-gold-light"
              >
                Перейти к подтверждению
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {/* Шаг 5: Подтверждение */}
        {step === 5 && selectedService && effectivePricing && activeDay && (
          <div className="space-y-6 rounded-3xl border border-white/10 bg-charcoal p-6 sm:p-8">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="font-serif text-2xl font-semibold text-ivory sm:text-3xl">
                  5. Проверьте детали записи
                </h2>
                <p className="mt-1 text-sm text-muted">
                  После подтверждения вы сможете подключить уведомления в
                  Telegram
                </p>
              </div>
              <button
                type="button"
                onClick={() => setStep(4)}
                className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-muted hover:text-gold"
              >
                <ArrowLeft className="h-4 w-4" />
                Изменить
              </button>
            </div>

            <div className="space-y-3 rounded-2xl border border-white/10 bg-obsidian/80 p-5 text-sm">
              <div className="flex justify-between gap-4 border-b border-white/10 pb-3">
                <span className="text-muted">Услуга</span>
                <span className="text-right font-semibold text-ivory">
                  {selectedService.name} (
                  {formatDuration(effectivePricing.durationMin)})
                </span>
              </div>
              <div className="flex justify-between gap-4 border-b border-white/10 pb-3">
                <span className="text-muted">Мастер</span>
                <span className="text-right font-semibold text-ivory">
                  {selectedBarber?.name ?? "Любой свободный мастер"}
                </span>
              </div>
              <div className="flex justify-between gap-4 border-b border-white/10 pb-3">
                <span className="text-muted">Дата и время</span>
                <span className="text-right font-semibold text-gold-light">
                  {activeDay.label} ({activeDay.weekday}), {selectedTime}
                </span>
              </div>
              <div className="flex justify-between gap-4 border-b border-white/10 pb-3">
                <span className="text-muted">Клиент</span>
                <span className="text-right font-semibold text-ivory">
                  {clientName.trim()} • {clientPhone.trim()}
                </span>
              </div>
              {comment.trim() && (
                <div className="flex justify-between gap-4 border-b border-white/10 pb-3">
                  <span className="text-muted">Комментарий</span>
                  <span className="text-right text-ivory/80">
                    {comment.trim()}
                  </span>
                </div>
              )}
              <div className="flex justify-between gap-4 pt-1 text-base">
                <span className="font-semibold text-ivory">Итого</span>
                <span className="font-bold text-gold">
                  {formatPrice(effectivePricing.priceRub)}
                </span>
              </div>
            </div>

            {submitError && (
              <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs text-red-300">
                {submitError}
              </p>
            )}

            <button
              type="button"
              disabled={submitting}
              onClick={handleSubmitBooking}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-gold px-6 py-4 text-xs font-bold uppercase tracking-[0.16em] text-obsidian transition hover:bg-gold-light disabled:opacity-60"
            >
              {submitting ? "Создаём запись..." : "Подтвердить запись"}
              <CheckCircle2 className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>

      {/* Правая боковая сводка */}
      <aside className="lg:col-span-4">
        <div className="sticky top-28 rounded-3xl border border-white/10 bg-charcoal p-6">
          <span className="text-xs font-semibold uppercase tracking-[0.22em] text-gold">
            Ваш визит
          </span>
          <h3 className="mt-1 font-serif text-2xl font-semibold text-ivory">
            Сводка записи
          </h3>

          <div className="mt-6 space-y-4 text-sm">
            <div className="flex items-start gap-3">
              <Scissors className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
              <div className="min-w-0 flex-1">
                <p className="text-xs text-muted">Услуга</p>
                <p className="font-medium text-ivory">
                  {selectedService?.name ?? "Не выбрана"}
                </p>
                {effectivePricing && (
                  <p className="text-xs text-gold">
                    {formatDuration(effectivePricing.durationMin)} •{" "}
                    {formatPrice(effectivePricing.priceRub)}
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-start gap-3">
              <User className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
              <div className="min-w-0 flex-1">
                <p className="text-xs text-muted">Мастер</p>
                <p className="font-medium text-ivory">
                  {selectedBarberSlug === "any"
                    ? "Любой свободный мастер"
                    : selectedBarber?.name ?? "Не выбран"}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <CalendarDays className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
              <div className="min-w-0 flex-1">
                <p className="text-xs text-muted">Дата и время</p>
                <p className="font-medium text-ivory">
                  {selectedTime && activeDay
                    ? `${activeDay.label} (${activeDay.weekday}), ${selectedTime}`
                    : "Не выбраны"}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-6 border-t border-white/10 pt-5">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted">Стоимость</span>
              <span className="font-serif text-2xl font-semibold text-gold">
                {effectivePricing ? formatPrice(effectivePricing.priceRub) : "—"}
              </span>
            </div>
            <p className="mt-2 text-xs text-muted">
              Оплата картой или наличными в барбершопе после визита.
            </p>
          </div>
        </div>
      </aside>
    </div>
  );
}
