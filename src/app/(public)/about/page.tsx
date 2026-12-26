import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Award, Coffee, Scissors, ShieldCheck } from "lucide-react";
import { ADVANTAGES, SHOP_INFO } from "@/data/mock-data";

export const metadata: Metadata = {
  title: "О нас",
  description:
    "Философия, атмосфера, стандарты стерильности и команда барбершопа NOIR & BLADE.",
};

const PILLARS = [
  {
    icon: Scissors,
    value: "8 500+",
    label: "Стрижек и ритуалов бритья за год",
  },
  {
    icon: Award,
    value: "4.95 ★",
    label: "Средняя оценка гостей по реальным визитам",
  },
  {
    icon: ShieldCheck,
    value: "100%",
    label: "Стерильный инструмент и одноразовые лезвия",
  },
  {
    icon: Coffee,
    value: "Specialty",
    label: "Свежеобжаренный кофе и напитки каждому гостю",
  },
];

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="grid items-center gap-10 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-6">
          <span className="text-xs font-semibold uppercase tracking-[0.24em] text-gold">
            О барбершопе
          </span>
          <h1 className="font-serif text-4xl font-semibold leading-tight text-ivory sm:text-5xl">
            {SHOP_INFO.name} — культура мужского ухода без лишнего шума
          </h1>
          <p className="text-sm leading-relaxed text-ivory/80 sm:text-base">
            Мы открыли NOIR &amp; BLADE на Малой Бронной с простой идеей:
            соединить ремесло классического лондонского барберинга, строгую
            эстетику современного пространства и безупречный цифровой сервис.
          </p>
          <p className="text-sm leading-relaxed text-muted sm:text-base">
            У нас нет потоковой спешки. Каждый визит начинается с короткой
            диагностики волос и формы лица, продолжается точной работой
            ножницами и машинкой, а завершается рекомендациями по ежедневному
            уходу.
          </p>

          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href="/booking"
              className="inline-flex items-center gap-2 rounded-full bg-gold px-6 py-3.5 text-xs font-bold uppercase tracking-wider text-obsidian transition hover:bg-gold-light"
            >
              Записаться на визит
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/barbers"
              className="inline-flex items-center justify-center rounded-full border border-white/15 bg-white/5 px-6 py-3.5 text-xs font-semibold uppercase tracking-wider text-ivory transition hover:border-gold/50 hover:text-gold"
            >
              Познакомиться с командой
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 lg:col-span-6">
          <div className="overflow-hidden rounded-2xl border border-white/10">
            <img
              src="https://images.unsplash.com/photo-1585747860715-2ba37e788b70?auto=format&fit=crop&w=900&q=80"
              alt="Интерьер барбершопа"
              className="aspect-[3/4] w-full object-cover"
            />
          </div>
          <div className="overflow-hidden rounded-2xl border border-white/10 pt-8">
            <img
              src="https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=900&q=80"
              alt="Мастер за работой"
              className="aspect-[3/4] w-full rounded-2xl object-cover"
            />
          </div>
        </div>
      </div>

      {/* Цифры */}
      <section className="mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {PILLARS.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.label}
              className="rounded-2xl border border-white/10 bg-charcoal p-6"
            >
              <Icon className="h-6 w-6 text-gold" />
              <p className="mt-4 font-serif text-3xl font-semibold text-ivory">
                {item.value}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-muted">
                {item.label}
              </p>
            </div>
          );
        })}
      </section>

      {/* Принципы */}
      <section className="mt-16">
        <span className="text-xs font-semibold uppercase tracking-[0.24em] text-gold">
          Наши стандарты
        </span>
        <h2 className="mt-2 font-serif text-3xl font-semibold text-ivory">
          Почему гости возвращаются к нам
        </h2>

        <div className="mt-8 grid gap-5 md:grid-cols-2">
          {ADVANTAGES.map((adv) => (
            <div
              key={adv.title}
              className="rounded-2xl border border-white/10 bg-charcoal p-6"
            >
              <h3 className="font-serif text-2xl font-semibold text-gold-light">
                {adv.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                {adv.description}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
