import type { Metadata } from "next";
import { Suspense } from "react";
import { BookingWizard } from "@/components/booking/BookingWizard";

export const metadata: Metadata = {
  title: "Онлайн-запись",
  description:
    "Быстрая пошаговая онлайн-запись в барбершоп NOIR & BLADE: выберите услугу, мастера, дату и удобный слот.",
};

export default function BookingPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-10 max-w-2xl">
        <span className="text-xs font-semibold uppercase tracking-[0.24em] text-gold">
          Бронирование 24/7
        </span>
        <h1 className="mt-2 font-serif text-4xl font-semibold text-ivory sm:text-5xl">
          Онлайн-запись
        </h1>
        <p className="mt-3 text-sm text-muted sm:text-base">
          Выберите услугу, мастера и удобное время. После подтверждения вы
          сможете привязать запись к Telegram для напоминаний.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="rounded-3xl border border-white/10 bg-charcoal p-10 text-center text-sm text-muted">
            Загрузка формы записи...
          </div>
        }
      >
        <BookingWizard />
      </Suspense>
    </div>
  );
}
