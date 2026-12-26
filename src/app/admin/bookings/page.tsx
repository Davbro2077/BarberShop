"use client";

import {
  LayoutGrid,
  List,
  Plus,
  Search,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import {
  BOOKING_SOURCE_LABELS,
  BOOKING_STATUS_META,
  INITIAL_BOOKINGS,
  INITIAL_TIME_BLOCKS,
  type BookingStatus,
  type MockBooking,
} from "@/data/admin-mock-data";
import { BARBERS, SERVICES } from "@/data/mock-data";
import { formatPrice } from "@/lib/format";

const HOURS = [
  "10:00",
  "11:00",
  "12:00",
  "13:00",
  "14:00",
  "15:00",
  "16:00",
  "17:00",
  "18:00",
  "19:00",
  "20:00",
];

export default function AdminBookingsPage() {
  const [view, setView] = useState<"grid" | "table">("grid");
  const [bookings, setBookings] = useState<MockBooking[]>(INITIAL_BOOKINGS);
  const [barberFilter, setBarberFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<BookingStatus | "ALL">(
    "ALL",
  );
  const [search, setSearch] = useState("");
  const [createOpen, setCreateOpen] = useState(false);

  // Поля ручного создания записи
  const [newBarberSlug, setNewBarberSlug] = useState(BARBERS[0].slug);
  const [newServiceSlug, setNewServiceSlug] = useState(SERVICES[0].slug);
  const [newTime, setNewTime] = useState("17:00");
  const [newClientName, setNewClientName] = useState("");
  const [newClientPhone, setNewClientPhone] = useState("");

  const filteredBookings = bookings.filter((b) => {
    if (barberFilter !== "all" && b.barberSlug !== barberFilter) return false;
    if (statusFilter !== "ALL" && b.status !== statusFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        b.clientName.toLowerCase().includes(q) ||
        b.clientPhone.toLowerCase().includes(q) ||
        b.code.toLowerCase().includes(q)
      );
    }
    return true;
  });

  useEffect(() => {
    fetch("/api/admin/bookings")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && Array.isArray(data.bookings) && data.bookings.length > 0) {
          setBookings(data.bookings);
        }
      })
      .catch(() => {});
  }, []);

  const updateStatus = async (id: string, status: BookingStatus) => {
    setBookings((prev) =>
      prev.map((b) => (b.id === id ? { ...b, status } : b)),
    );
    await fetch(`/api/admin/bookings/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    }).catch(() => {});
  };

  const handleCreateManual = (e: React.FormEvent) => {
    e.preventDefault();
    const barber = BARBERS.find((b) => b.slug === newBarberSlug);
    const service = SERVICES.find((s) => s.slug === newServiceSlug);
    if (!barber || !service || !newClientName.trim() || !newClientPhone.trim()) {
      return;
    }
    const created: MockBooking = {
      id: `bk-adm-${Date.now()}`,
      code: `NB-${Math.floor(6000 + Math.random() * 3000)}`,
      barberSlug: barber.slug,
      barberName: barber.name,
      serviceSlug: service.slug,
      serviceName: service.name,
      clientName: newClientName.trim(),
      clientPhone: newClientPhone.trim(),
      date: "2026-12-26",
      dateLabel: "Сегодня",
      time: newTime,
      endTime: newTime,
      durationMin: service.durationMin,
      priceRub: service.priceRub,
      status: "CONFIRMED",
      source: "ADMIN",
    };
    setBookings((prev) => [created, ...prev]);
    setCreateOpen(false);
    setNewClientName("");
    setNewClientPhone("");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-[0.22em] text-gold">
            Единое расписание
          </span>
          <h1 className="mt-1 font-serif text-3xl font-semibold text-ivory sm:text-4xl">
            Записи всех мастеров
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex rounded-xl border border-white/15 bg-charcoal p-1">
            <button
              type="button"
              onClick={() => setView("grid")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold ${
                view === "grid"
                  ? "bg-gold text-obsidian"
                  : "text-ivory/75 hover:text-ivory"
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              Шахматка
            </button>
            <button
              type="button"
              onClick={() => setView("table")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold ${
                view === "table"
                  ? "bg-gold text-obsidian"
                  : "text-ivory/75 hover:text-ivory"
              }`}
            >
              <List className="h-3.5 w-3.5" />
              Таблица
            </button>
          </div>

          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-full bg-gold px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-obsidian hover:bg-gold-light"
          >
            <Plus className="h-4 w-4" />
            Новая запись
          </button>
        </div>
      </div>

      {/* Шахматка по всем мастерам */}
      {view === "grid" && (
        <div className="overflow-x-auto rounded-3xl border border-white/10 bg-charcoal p-4">
          <div className="min-w-[820px]">
            <div className="grid grid-cols-[76px_repeat(4,1fr)] gap-2 border-b border-white/10 pb-3">
              <div className="text-xs font-semibold uppercase tracking-wider text-muted">
                Время
              </div>
              {BARBERS.map((barber) => (
                <div
                  key={barber.id}
                  className="flex items-center gap-2.5 rounded-xl bg-obsidian/70 px-3 py-2"
                >
                  <img
                    src={barber.avatarUrl}
                    alt={barber.name}
                    className="h-8 w-8 rounded-full object-cover object-top"
                  />
                  <span className="truncate text-xs font-semibold text-ivory">
                    {barber.name}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-2 divide-y divide-white/5">
              {HOURS.map((hour) => (
                <div
                  key={hour}
                  className="grid grid-cols-[76px_repeat(4,1fr)] gap-2 py-2"
                >
                  <div className="pt-2 text-xs font-semibold text-muted">
                    {hour}
                  </div>
                  {BARBERS.map((barber) => {
                    const slotBooking = bookings.find(
                      (b) =>
                        b.date === "2026-12-26" &&
                        b.barberSlug === barber.slug &&
                        b.time.startsWith(hour.slice(0, 2)),
                    );
                    const slotBlock = INITIAL_TIME_BLOCKS.find(
                      (tb) =>
                        tb.date === "2026-12-26" &&
                        tb.barberSlug === barber.slug &&
                        tb.startTime.startsWith(hour.slice(0, 2)),
                    );

                    if (slotBooking) {
                      const meta = BOOKING_STATUS_META[slotBooking.status];
                      return (
                        <div
                          key={barber.id}
                          className={`rounded-xl border p-2.5 text-xs ${meta.badgeClass}`}
                        >
                          <div className="flex items-center justify-between gap-1 font-semibold">
                            <span className="truncate">
                              {slotBooking.clientName}
                            </span>
                            <span>{slotBooking.time}</span>
                          </div>
                          <p className="mt-0.5 truncate opacity-90">
                            {slotBooking.serviceName}
                          </p>
                        </div>
                      );
                    }

                    if (slotBlock) {
                      return (
                        <div
                          key={barber.id}
                          className="rounded-xl border border-dashed border-white/15 bg-white/[0.03] p-2.5 text-[11px] text-muted"
                        >
                          Перерыв: {slotBlock.reason}
                        </div>
                      );
                    }

                    return (
                      <div
                        key={barber.id}
                        className="min-h-[52px] rounded-xl border border-white/[0.04] bg-obsidian/30"
                      />
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Табличный вид с фильтрами */}
      {view === "table" && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-3">
            <div className="relative min-w-[220px] flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Поиск по клиенту, телефону, коду..."
                className="w-full rounded-xl border border-white/15 bg-charcoal py-2.5 pl-9 pr-4 text-xs text-ivory placeholder:text-muted focus:border-gold focus:outline-none"
              />
            </div>

            <select
              value={barberFilter}
              onChange={(e) => setBarberFilter(e.target.value)}
              className="rounded-xl border border-white/15 bg-charcoal px-3 py-2.5 text-xs text-ivory"
            >
              <option value="all">Все мастера</option>
              {BARBERS.map((b) => (
                <option key={b.id} value={b.slug}>
                  {b.name}
                </option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as BookingStatus | "ALL")
              }
              className="rounded-xl border border-white/15 bg-charcoal px-3 py-2.5 text-xs text-ivory"
            >
              <option value="ALL">Все статусы</option>
              {(Object.keys(BOOKING_STATUS_META) as BookingStatus[]).map(
                (st) => (
                  <option key={st} value={st}>
                    {BOOKING_STATUS_META[st].label}
                  </option>
                ),
              )}
            </select>
          </div>

          <div className="overflow-x-auto rounded-3xl border border-white/10 bg-charcoal p-5">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-white/10 text-muted">
                  <th className="pb-3 pr-4">Код / Дата</th>
                  <th className="pb-3 pr-4">Мастер</th>
                  <th className="pb-3 pr-4">Клиент</th>
                  <th className="pb-3 pr-4">Услуга</th>
                  <th className="pb-3 pr-4">Источник</th>
                  <th className="pb-3 pr-4">Сумма</th>
                  <th className="pb-3">Статус</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filteredBookings.map((bk) => (
                  <tr key={bk.id}>
                    <td className="py-3.5 pr-4">
                      <p className="font-semibold text-gold">{bk.code}</p>
                      <p className="text-[11px] text-muted">
                        {bk.dateLabel}, {bk.time}
                      </p>
                    </td>
                    <td className="py-3.5 pr-4 text-ivory">{bk.barberName}</td>
                    <td className="py-3.5 pr-4">
                      <p className="font-medium text-ivory">{bk.clientName}</p>
                      <p className="text-[11px] text-muted">{bk.clientPhone}</p>
                    </td>
                    <td className="py-3.5 pr-4 text-ivory/85">
                      {bk.serviceName}
                    </td>
                    <td className="py-3.5 pr-4 text-muted">
                      {BOOKING_SOURCE_LABELS[bk.source]}
                    </td>
                    <td className="py-3.5 pr-4 font-semibold text-ivory">
                      {formatPrice(bk.priceRub)}
                    </td>
                    <td className="py-3.5">
                      <select
                        value={bk.status}
                        onChange={(e) =>
                          updateStatus(bk.id, e.target.value as BookingStatus)
                        }
                        className="rounded-lg border border-white/15 bg-obsidian px-2.5 py-1 text-xs text-ivory"
                      >
                        {(
                          Object.keys(BOOKING_STATUS_META) as BookingStatus[]
                        ).map((st) => (
                          <option key={st} value={st}>
                            {BOOKING_STATUS_META[st].label}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Модалка ручного создания записи */}
      {createOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
          <form
            onSubmit={handleCreateManual}
            className="w-full max-w-md space-y-4 rounded-3xl border border-white/15 bg-charcoal p-6"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-2xl font-semibold text-ivory">
                Новая запись (админ)
              </h2>
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="text-muted hover:text-ivory"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div>
              <label className="text-xs text-muted">Мастер</label>
              <select
                value={newBarberSlug}
                onChange={(e) => setNewBarberSlug(e.target.value)}
                className="mt-1 w-full rounded-xl border border-white/15 bg-obsidian px-3 py-2.5 text-sm text-ivory"
              >
                {BARBERS.map((b) => (
                  <option key={b.id} value={b.slug}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs text-muted">Услуга</label>
              <select
                value={newServiceSlug}
                onChange={(e) => setNewServiceSlug(e.target.value)}
                className="mt-1 w-full rounded-xl border border-white/15 bg-obsidian px-3 py-2.5 text-sm text-ivory"
              >
                {SERVICES.map((s) => (
                  <option key={s.id} value={s.slug}>
                    {s.name} ({formatPrice(s.priceRub)})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs text-muted">Время (сегодня)</label>
              <select
                value={newTime}
                onChange={(e) => setNewTime(e.target.value)}
                className="mt-1 w-full rounded-xl border border-white/15 bg-obsidian px-3 py-2.5 text-sm text-ivory"
              >
                {HOURS.map((h) => (
                  <option key={h} value={h}>
                    {h}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-muted">Имя клиента</label>
                <input
                  type="text"
                  required
                  value={newClientName}
                  onChange={(e) => setNewClientName(e.target.value)}
                  placeholder="Иван"
                  className="mt-1 w-full rounded-xl border border-white/15 bg-obsidian px-3 py-2.5 text-sm text-ivory"
                />
              </div>
              <div>
                <label className="text-xs text-muted">Телефон</label>
                <input
                  type="tel"
                  required
                  value={newClientPhone}
                  onChange={(e) => setNewClientPhone(e.target.value)}
                  placeholder="+7 (999) 000-00-00"
                  className="mt-1 w-full rounded-xl border border-white/15 bg-obsidian px-3 py-2.5 text-sm text-ivory"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full rounded-full bg-gold py-3 text-xs font-bold uppercase tracking-wider text-obsidian hover:bg-gold-light"
            >
              Создать запись
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
