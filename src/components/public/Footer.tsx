import Link from "next/link";
import { Clock, MapPin, Phone, Scissors, Send } from "lucide-react";
import { SHOP_INFO } from "@/data/mock-data";

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-charcoal">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <Link href="/" className="inline-flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-full border border-gold/40 bg-gold/10 text-gold">
                <Scissors className="h-5 w-5" />
              </span>
              <span className="font-serif text-xl font-semibold tracking-[0.14em] text-ivory">
                {SHOP_INFO.name}
              </span>
            </Link>
            <p className="text-sm leading-relaxed text-muted">
              {SHOP_INFO.tagline}. Безупречная классика, современные формы и
              клубный сервис в центре Москвы.
            </p>
            <a
              href={SHOP_INFO.telegramUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-gold/10 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-gold transition hover:bg-gold hover:text-obsidian"
            >
              <Send className="h-3.5 w-3.5" />
              Бот и Mini App
            </a>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">
              Навигация
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-ivory/75">
              <li>
                <Link href="/services" className="transition hover:text-gold">
                  Услуги и цены
                </Link>
              </li>
              <li>
                <Link href="/barbers" className="transition hover:text-gold">
                  Наши мастера
                </Link>
              </li>
              <li>
                <Link href="/booking" className="transition hover:text-gold">
                  Онлайн-запись
                </Link>
              </li>
              <li>
                <Link href="/about" className="transition hover:text-gold">
                  О барбершопе
                </Link>
              </li>
              <li>
                <Link href="/contacts" className="transition hover:text-gold">
                  Контакты
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">
              Контакты
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-ivory/80">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                <span>{SHOP_INFO.address}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-gold" />
                <a
                  href={SHOP_INFO.phoneHref}
                  className="transition hover:text-gold"
                >
                  {SHOP_INFO.phone}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Clock className="h-4 w-4 shrink-0 text-gold" />
                <span>{SHOP_INFO.workHoursText}</span>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">
              Сервисы
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-ivory/75">
              <li>
                <Link href="/booking" className="transition hover:text-gold">
                  Запись на сайте 24/7
                </Link>
              </li>
              <li>
                <Link href="/tg" className="transition hover:text-gold">
                  Telegram Mini App
                </Link>
              </li>
              <li>
                <Link href="/login" className="transition hover:text-gold">
                  Вход для мастеров и админов
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-muted sm:flex-row">
          <p>© {new Date().getFullYear()} {SHOP_INFO.name}. Все права защищены.</p>
          <p>{SHOP_INFO.metro}</p>
        </div>
      </div>
    </footer>
  );
}
