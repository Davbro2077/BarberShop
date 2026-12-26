import { Clock, ExternalLink, MapPin, Phone, Send } from "lucide-react";
import { SHOP_INFO } from "@/data/mock-data";

export function MapCard() {
  const yandexUrl = `https://yandex.ru/maps/?pt=${SHOP_INFO.mapLng},${SHOP_INFO.mapLat}&z=16&l=map`;
  const osmEmbedUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${
    SHOP_INFO.mapLng - 0.008
  }%2C${SHOP_INFO.mapLat - 0.005}%2C${SHOP_INFO.mapLng + 0.008}%2C${
    SHOP_INFO.mapLat + 0.005
  }&layer=mapnik&marker=${SHOP_INFO.mapLat}%2C${SHOP_INFO.mapLng}`;

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <div className="flex flex-col justify-between rounded-2xl border border-white/10 bg-charcoal p-7 lg:col-span-5">
        <div className="space-y-6">
          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.24em] text-gold">
              Локация и связь
            </span>
            <h3 className="mt-2 font-serif text-3xl font-semibold text-ivory">
              Ждём вас в центре
            </h3>
          </div>

          <div className="space-y-4 text-sm">
            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-gold" />
              <div>
                <p className="font-medium text-ivory">{SHOP_INFO.address}</p>
                <p className="mt-0.5 text-muted">{SHOP_INFO.metro}</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Clock className="mt-0.5 h-5 w-5 shrink-0 text-gold" />
              <div>
                <p className="font-medium text-ivory">
                  {SHOP_INFO.workHoursText}
                </p>
                <p className="mt-0.5 text-muted">
                  Без выходных • Бесплатная гостевая парковка во дворе
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Phone className="mt-0.5 h-5 w-5 shrink-0 text-gold" />
              <div>
                <a
                  href={SHOP_INFO.phoneHref}
                  className="font-medium text-ivory transition hover:text-gold"
                >
                  {SHOP_INFO.phone}
                </a>
                <p className="mt-0.5 text-muted">{SHOP_INFO.email}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap gap-3">
          <a
            href={SHOP_INFO.telegramUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-gold px-5 py-3 text-xs font-semibold uppercase tracking-wider text-obsidian transition hover:bg-gold-light"
          >
            <Send className="h-4 w-4" />
            Telegram-бот
          </a>
          <a
            href={yandexUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-5 py-3 text-xs font-semibold uppercase tracking-wider text-ivory transition hover:border-gold/50 hover:text-gold"
          >
            Открыть на карте
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>

      <div className="relative min-h-[340px] overflow-hidden rounded-2xl border border-white/10 bg-graphite lg:col-span-7">
        <iframe
          title="Карта расположения NOIR & BLADE"
          src={osmEmbedUrl}
          loading="lazy"
          className="h-full min-h-[340px] w-full grayscale invert-[0.88] contrast-[1.08] opacity-90"
        />
        <div className="pointer-events-none absolute inset-0 rounded-2xl ring-1 ring-inset ring-white/10" />
      </div>
    </div>
  );
}
