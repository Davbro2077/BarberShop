import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Car, MessageCircle, Send } from "lucide-react";
import { MapCard } from "@/components/public/MapCard";
import { SHOP_INFO } from "@/data/mock-data";

export const metadata: Metadata = {
  title: "Контакты",
  description:
    "Адрес, режим работы, карта проезда, телефон и Telegram-бот барбершопа NOIR & BLADE.",
};

export default function ContactsPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="max-w-2xl">
        <span className="text-xs font-semibold uppercase tracking-[0.24em] text-gold">
          Связаться с нами
        </span>
        <h1 className="mt-2 font-serif text-4xl font-semibold text-ivory sm:text-5xl">
          Контакты и локация
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-muted sm:text-base">
          Мы находимся в шаговой доступности от метро Тверская и Маяковская.
          Записаться можно на сайте, по телефону или через нашего Telegram-бота.
        </p>
      </div>

      <div className="mt-10">
        <MapCard />
      </div>

      <div className="mt-10 grid gap-5 md:grid-cols-3">
        <div className="rounded-2xl border border-white/10 bg-charcoal p-6">
          <Car className="h-6 w-6 text-gold" />
          <h2 className="mt-4 font-serif text-2xl font-semibold text-ivory">
            Как добраться и парковка
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            Вход со стороны Малой Бронной через арку с вывеской NOIR &amp; BLADE.
            Для гостей на автомобиле доступен бесплатный въезд во двор по звонку
            администратору за 10 минут до визита.
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-charcoal p-6">
          <Send className="h-6 w-6 text-gold" />
          <h2 className="mt-4 font-serif text-2xl font-semibold text-ivory">
            Telegram-бот и Mini App
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            Запись в два тапа, напоминания за 24 часа и 1 час, быстрый перенос
            визита и история посещений прямо внутри Telegram.
          </p>
          <a
            href={SHOP_INFO.telegramUrl}
            target="_blank"
            rel="noreferrer"
            className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-gold hover:underline"
          >
            Открыть @{SHOP_INFO.telegramBotUsername}
            <ArrowRight className="h-3.5 w-3.5" />
          </a>
        </div>

        <div className="rounded-2xl border border-white/10 bg-charcoal p-6">
          <MessageCircle className="h-6 w-6 text-gold" />
          <h2 className="mt-4 font-serif text-2xl font-semibold text-ivory">
            Быстрая онлайн-запись
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            Выберите нужную услугу, любимого мастера и свободный слот без
            звонков и ожидания ответа администратора.
          </p>
          <Link
            href="/booking"
            className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-gold hover:underline"
          >
            Перейти к записи
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
