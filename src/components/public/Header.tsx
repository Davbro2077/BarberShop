"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Scissors, Send, X } from "lucide-react";
import { useState } from "react";
import { SHOP_INFO } from "@/data/mock-data";

const NAV_LINKS = [
  { href: "/services", label: "Услуги" },
  { href: "/barbers", label: "Мастера" },
  { href: "/about", label: "О нас" },
  { href: "/contacts", label: "Контакты" },
];

export function Header() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-obsidian/85 backdrop-blur-xl">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="group flex items-center gap-3 focus:outline-none"
          onClick={() => setMobileOpen(false)}
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-full border border-gold/40 bg-gold/10 text-gold transition-colors group-hover:border-gold group-hover:bg-gold group-hover:text-obsidian">
            <Scissors className="h-5 w-5" />
          </span>
          <div className="flex flex-col">
            <span className="font-serif text-xl font-semibold tracking-[0.14em] text-ivory">
              {SHOP_INFO.name}
            </span>
            <span className="text-[10px] uppercase tracking-[0.24em] text-gold/80">
              Barbershop • Moscow
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-8 md:flex">
          {NAV_LINKS.map((link) => {
            const isActive =
              pathname === link.href || pathname.startsWith(`${link.href}/`);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`text-sm font-medium tracking-wide transition-colors ${
                  isActive
                    ? "text-gold"
                    : "text-ivory/80 hover:text-gold-light"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <a
            href={SHOP_INFO.telegramUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-medium uppercase tracking-wider text-ivory/90 transition hover:border-gold/50 hover:text-gold"
          >
            <Send className="h-3.5 w-3.5 text-gold" />
            Telegram
          </a>
          <Link
            href="/booking"
            className="inline-flex items-center justify-center rounded-full bg-gold px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-obsidian transition hover:bg-gold-light"
          >
            Записаться
          </Link>
        </div>

        <button
          type="button"
          aria-label="Открыть меню"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-ivory transition hover:border-gold/50 hover:text-gold md:hidden"
        >
          {mobileOpen ? (
            <X className="h-5 w-5" />
          ) : (
            <Menu className="h-5 w-5" />
          )}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-white/10 bg-charcoal px-4 pb-6 pt-4 md:hidden">
          <nav className="flex flex-col gap-2">
            {NAV_LINKS.map((link) => {
              const isActive =
                pathname === link.href || pathname.startsWith(`${link.href}/`);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={`rounded-xl px-4 py-3 text-base font-medium transition ${
                    isActive
                      ? "bg-gold/15 text-gold"
                      : "text-ivory/85 hover:bg-white/5"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <a
              href={SHOP_INFO.telegramUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm font-medium text-ivory"
            >
              <Send className="h-4 w-4 text-gold" />
              Telegram
            </a>
            <Link
              href="/booking"
              onClick={() => setMobileOpen(false)}
              className="inline-flex items-center justify-center rounded-xl bg-gold px-4 py-3 text-sm font-semibold text-obsidian"
            >
              Записаться
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
