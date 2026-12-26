import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ServicesCatalog } from "@/components/public/ServicesCatalog";
import { getCategoriesAndServicesFromDb } from "@/lib/shop-data";

export const metadata: Metadata = {
  title: "Услуги и цены",
  description:
    "Полный прайс-лист барбершопа NOIR & BLADE: мужские стрижки, фейд, моделирование бороды, королевское бритьё и комплексный уход.",
};

export default async function ServicesPage() {
  const { categories, services } = await getCategoriesAndServicesFromDb();
  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="max-w-2xl">
        <span className="text-xs font-semibold uppercase tracking-[0.24em] text-gold">
          Прайс-лист
        </span>
        <h1 className="mt-2 font-serif text-4xl font-semibold text-ivory sm:text-5xl">
          Услуги и стоимость
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-muted sm:text-base">
          Указаны базовые цены категории Barber. Итоговая стоимость может
          отличаться в зависимости от грейда выбранного мастера — точная цена
          показывается на шаге выбора барбера.
        </p>
      </div>

      <div className="mt-10">
        <ServicesCatalog categories={categories} services={services} />
      </div>

      <div className="mt-16 flex flex-col items-start justify-between gap-6 rounded-2xl border border-gold/30 bg-gradient-to-r from-gold/15 via-charcoal to-charcoal p-8 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-serif text-2xl font-semibold text-ivory sm:text-3xl">
            Не уверены, какую процедуру выбрать?
          </h2>
          <p className="mt-1.5 text-sm text-ivory/75">
            Выберите удобного мастера — перед началом он проведёт консультацию
            и подберёт оптимальный вариант.
          </p>
        </div>
        <Link
          href="/barbers"
          className="inline-flex shrink-0 items-center gap-2 rounded-full bg-gold px-6 py-3.5 text-xs font-bold uppercase tracking-wider text-obsidian transition hover:bg-gold-light"
        >
          Выбрать мастера
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
