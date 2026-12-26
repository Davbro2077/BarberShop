# SPEC — Техническая спецификация: веб-платформа барбершопа

## 1. Технологический стек

| Слой | Технология | Назначение |
|---|---|---|
| Фронтенд и API | **Next.js (App Router, TypeScript)** | Единое приложение: публичный сайт, `/tg`, `/cabinet`, `/admin` и REST API |
| Стили и UI | **Tailwind CSS**, `lucide-react`, лёгкие переиспользуемые UI-компоненты | Тёмная премиальная дизайн-система + адаптация `/tg` под `WebApp.themeParams` |
| Валидация | **Zod** | Валидация входных данных форм, API-запросов и переменных окружения |
| База данных | **Neon (PostgreSQL)** + **Prisma ORM** | Serverless PostgreSQL, миграции, типизированные запросы, транзакции |
| Авторизация персонала | **bcryptjs** + **jose (JWT)** | Логин/пароль для `ADMIN` и `BARBER`, `httpOnly` cookie |
| Telegram | **grammY** | Единый бот в режиме webhook (`/api/telegram/webhook`) |
| Telegram Mini App Auth | Node `crypto` (HMAC-SHA256) | Серверная валидация `Telegram.WebApp.initData` |
| Работа с датами | **date-fns** + **date-fns-tz** | Расчёт слотов и напоминаний в часовом поясе барбершопа |
| Деплой и Cron | **Vercel** + **Neon** + **Upstash QStash / cron-job.org** | Хостинг, БД и периодический вызов `/api/cron/notifications` |

> **Примечание по сборке и тестам:** для unit-тестов (алгоритм слотов, валидация `initData`) используется `vitest`, для финальных E2E-сценариев — `playwright`.

---

## 2. Структура директорий проекта

```text
BarberShop/
├── prisma/
│   ├── schema.prisma              # Схема БД
│   ├── seed.ts                    # Начальные данные (админ, мастера, услуги, графики, отзывы)
│   └── migrations/                # Миграции Prisma
├── public/
│   └── images/                    # Изображения (демо/статика при необходимости)
├── src/
│   ├── middleware.ts              # Защита маршрутов /admin и /cabinet (JWT cookie + редирект)
│   ├── app/
│   │   ├── layout.tsx             # Корневой layout (шрифты, метаданные, тёмная тема)
│   │   ├── globals.css            # Дизайн-токены Tailwind, переменные для /tg themeParams
│   │   ├── (public)/              # Публичный многостраничный сайт
│   │   │   ├── layout.tsx         # Header + Footer публичного сайта
│   │   │   ├── page.tsx           # Главная (/)
│   │   │   ├── services/page.tsx  # Услуги (/services)
│   │   │   ├── barbers/
│   │   │   │   ├── page.tsx       # Каталог мастеров (/barbers)
│   │   │   │   └── [slug]/page.tsx# Динамическая страница мастера (/barbers/[slug])
│   │   │   ├── booking/page.tsx   # Пошаговая онлайн-запись (/booking)
│   │   │   ├── about/page.tsx     # О нас (/about)
│   │   │   └── contacts/page.tsx  # Контакты (/contacts)
│   │   ├── tg/                    # Telegram Mini App
│   │   │   ├── layout.tsx         # Подключение Telegram WebApp SDK + синхронизация themeParams
│   │   │   └── page.tsx           # Экраны «Записаться», «Мои записи», «Контакты», перенос/отмена
│   │   ├── (auth)/
│   │   │   └── login/page.tsx     # Вход для ADMIN и BARBER
│   │   ├── cabinet/               # Личный кабинет мастера (BARBER)
│   │   │   ├── layout.tsx
│   │   │   ├── page.tsx           # Расписание и записи мастера
│   │   │   ├── schedule/page.tsx  # График работы и перерывы
│   │   │   ├── profile/page.tsx   # Профиль, портфолио и привязка Telegram
│   │   │   └── reviews/page.tsx   # Отзывы о мастере
│   │   ├── admin/                 # Админ-панель (ADMIN — видит всех мастеров)
│   │   │   ├── layout.tsx
│   │   │   ├── page.tsx           # Сводный дашборд
│   │   │   ├── bookings/page.tsx  # Общая шахматка всех мастеров + таблица записей
│   │   │   ├── barbers/page.tsx   # Управление мастерами, аккаунтами и ценами
│   │   │   ├── schedules/page.tsx # Графики и выходные всех мастеров
│   │   │   ├── services/page.tsx  # Категории и услуги
│   │   │   ├── clients/page.tsx   # База клиентов
│   │   │   ├── reviews/page.tsx   # Модерация отзывов
│   │   │   └── settings/page.tsx  # Настройки барбершопа
│   │   └── api/
│   │       ├── services/route.ts
│   │       ├── barbers/route.ts
│   │       ├── barbers/[slug]/route.ts
│   │       ├── slots/route.ts
│   │       ├── bookings/route.ts
│   │       ├── tg/
│   │       │   ├── bookings/route.ts
│   │       │   ├── bookings/[id]/reschedule/route.ts
│   │       │   ├── bookings/[id]/cancel/route.ts
│   │       │   └── reviews/route.ts
│   │       ├── auth/
│   │       │   ├── login/route.ts
│   │       │   ├── logout/route.ts
│   │       │   └── me/route.ts
│   │       ├── cabinet/
│   │       │   ├── bookings/route.ts
│   │       │   ├── bookings/[id]/route.ts
│   │       │   ├── schedule/route.ts
│   │       │   ├── time-blocks/route.ts
│   │       │   ├── time-blocks/[id]/route.ts
│   │       │   ├── profile/route.ts
│   │       │   ├── portfolio/route.ts
│   │       │   ├── reviews/route.ts
│   │       │   └── telegram-link/route.ts
│   │       ├── admin/
│   │       │   ├── dashboard/route.ts
│   │       │   ├── bookings/route.ts
│   │       │   ├── bookings/[id]/route.ts
│   │       │   ├── barbers/route.ts
│   │       │   ├── barbers/[id]/route.ts
│   │       │   ├── schedules/route.ts
│   │       │   ├── time-blocks/route.ts
│   │       │   ├── services/route.ts
│   │       │   ├── service-categories/route.ts
│   │       │   ├── clients/route.ts
│   │       │   ├── reviews/route.ts
│   │       │   ├── reviews/[id]/route.ts
│   │       │   └── settings/route.ts
│   │       ├── telegram/webhook/route.ts
│   │       └── cron/notifications/route.ts
│   ├── components/                # UI-компоненты (public, booking, tg, cabinet, admin, ui)
│   ├── data/                      # Мок-данные для этапов визуальной разработки (Шаги 1–2)
│   ├── lib/
│   │   ├── prisma.ts              # Singleton PrismaClient
│   │   ├── auth.ts                # JWT sign/verify, bcryptjs, cookie helpers, RBAC guards
│   │   ├── telegram-auth.ts       # Проверка initData (HMAC-SHA256)
│   │   ├── slots.ts               # Расчёт свободных слотов и ближайшего слота
│   │   ├── bookings.ts            # Транзакционное создание, перенос, отмена, смена статусов
│   │   ├── notifications.ts       # Отправка уведомлений + идемпотентный NotificationLog
│   │   ├── validation.ts          # Zod-схемы
│   │   ├── format.ts              # Форматирование цены, телефона, длительности, дат
│   │   └── bot/
│   │       ├── index.ts           # Инстанс grammY бота и регистрация обработчиков
│   │       └── keyboards.ts       # Reply и inline клавиатуры
│   └── types/                     # Общие TypeScript-типы
├── PRD.md
├── SPEC.md
└── tasks.md
```

---

## 3. Схема базы данных (`prisma/schema.prisma`)

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider  = "postgresql"
  url       = env("DATABASE_URL")
  directUrl = env("DIRECT_URL")
}

enum Role {
  ADMIN
  BARBER
}

enum BarberGrade {
  JUNIOR
  BARBER
  SENIOR
  TOP
  BRAND
}

enum BookingStatus {
  PENDING
  CONFIRMED
  COMPLETED
  CANCELLED
  NO_SHOW
}

enum BookingSource {
  SITE
  TELEGRAM
  ADMIN
}

enum NotificationType {
  BOOKING_CREATED_CLIENT
  BOOKING_RESCHEDULED_CLIENT
  BOOKING_CANCELLED_CLIENT
  REMINDER_24H
  REMINDER_1H
  REVIEW_REQUEST
  BARBER_NEW_BOOKING
  BARBER_RESCHEDULED
  BARBER_CANCELLED
}

model User {
  id           String   @id @default(cuid())
  email        String   @unique
  passwordHash String
  role         Role     @default(BARBER)
  isActive     Boolean  @default(true)
  barber       Barber?
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt
}

model Barber {
  id                String                @id @default(cuid())
  userId            String?               @unique
  user              User?                 @relation(fields: [userId], references: [id], onDelete: SetNull)
  slug              String                @unique
  name              String
  grade             BarberGrade           @default(BARBER)
  experienceYears   Int                   @default(1)
  bio               String                @db.Text
  approach          String                @db.Text
  specializations   String[]
  avatarUrl         String
  isActive          Boolean               @default(true)
  sortOrder         Int                   @default(0)
  telegramChatId    String?               @unique
  telegramUsername  String?
  telegramLinkToken String?               @unique
  portfolio         BarberPortfolioItem[]
  services          BarberService[]
  schedules         WorkingSchedule[]
  timeBlocks        TimeBlock[]
  bookings          Booking[]
  reviews           Review[]
  createdAt         DateTime              @default(now())
  updatedAt         DateTime              @updatedAt

  @@index([isActive, sortOrder])
}

model BarberPortfolioItem {
  id        String   @id @default(cuid())
  barberId  String
  barber    Barber   @relation(fields: [barberId], references: [id], onDelete: Cascade)
  imageUrl  String
  caption   String?
  sortOrder Int      @default(0)
  createdAt DateTime @default(now())

  @@index([barberId, sortOrder])
}

model ServiceCategory {
  id        String    @id @default(cuid())
  slug      String    @unique
  name      String
  sortOrder Int       @default(0)
  services  Service[]
}

model Service {
  id          String          @id @default(cuid())
  categoryId  String
  category    ServiceCategory @relation(fields: [categoryId], references: [id], onDelete: Restrict)
  slug        String          @unique
  name        String
  description String?         @db.Text
  durationMin Int
  priceRub    Int
  isPopular   Boolean         @default(false)
  isActive    Boolean         @default(true)
  sortOrder   Int             @default(0)
  barbers     BarberService[]
  bookings    Booking[]
  createdAt   DateTime        @default(now())
  updatedAt   DateTime        @updatedAt

  @@index([categoryId, sortOrder])
  @@index([isPopular, isActive])
}

model BarberService {
  barberId          String
  serviceId         String
  customPriceRub    Int?
  customDurationMin Int?
  isActive          Boolean @default(true)
  barber            Barber  @relation(fields: [barberId], references: [id], onDelete: Cascade)
  service           Service @relation(fields: [serviceId], references: [id], onDelete: Cascade)

  @@id([barberId, serviceId])
}

model Client {
  id               String    @id @default(cuid())
  name             String
  phone            String    @unique
  telegramUserId   String?   @unique
  telegramChatId   String?   @unique
  telegramUsername String?
  notes            String?   @db.Text
  bookings         Booking[]
  reviews          Review[]
  createdAt        DateTime  @default(now())
  updatedAt        DateTime  @updatedAt
}

model WorkingSchedule {
  id        String  @id @default(cuid())
  barberId  String
  barber    Barber  @relation(fields: [barberId], references: [id], onDelete: Cascade)
  dayOfWeek Int     // 0 = Вс, 1 = Пн, ... 6 = Сб
  isDayOff  Boolean @default(false)
  startTime String  // "10:00"
  endTime   String  // "22:00"

  @@unique([barberId, dayOfWeek])
}

model TimeBlock {
  id        String   @id @default(cuid())
  barberId  String
  barber    Barber   @relation(fields: [barberId], references: [id], onDelete: Cascade)
  startAt   DateTime
  endAt     DateTime
  reason    String?
  createdAt DateTime @default(now())

  @@index([barberId, startAt, endAt])
}

model Booking {
  id                String            @id @default(cuid())
  code              String            @unique // Короткий читаемый номер, напр. NB-4821
  clientId          String
  client            Client            @relation(fields: [clientId], references: [id], onDelete: Restrict)
  barberId          String
  barber            Barber            @relation(fields: [barberId], references: [id], onDelete: Restrict)
  serviceId         String
  service           Service           @relation(fields: [serviceId], references: [id], onDelete: Restrict)
  startAt           DateTime
  endAt             DateTime
  priceRub          Int               // Зафиксированная цена на момент записи
  durationMin       Int               // Зафиксированная длительность
  status            BookingStatus     @default(PENDING)
  source            BookingSource     @default(SITE)
  comment           String?           @db.Text
  telegramLinkToken String            @unique
  telegramChatId    String?           // Дублируем chatId для быстрой отправки уведомлений
  completedAt       DateTime?
  cancelledAt       DateTime?
  cancelReason      String?
  review            Review?
  notifications     NotificationLog[]
  createdAt         DateTime          @default(now())
  updatedAt         DateTime          @updatedAt

  @@index([barberId, startAt, endAt])
  @@index([clientId, startAt])
  @@index([status, startAt])
}

model Review {
  id          String   @id @default(cuid())
  bookingId   String?  @unique
  booking     Booking? @relation(fields: [bookingId], references: [id], onDelete: SetNull)
  barberId    String
  barber      Barber   @relation(fields: [barberId], references: [id], onDelete: Cascade)
  clientId    String?
  client      Client?  @relation(fields: [clientId], references: [id], onDelete: SetNull)
  authorName  String
  rating      Int      // 1..5
  comment     String?  @db.Text
  isPublished Boolean  @default(true)
  createdAt   DateTime @default(now())

  @@index([barberId, isPublished, createdAt])
}

model NotificationLog {
  id           String           @id @default(cuid())
  bookingId    String
  booking      Booking          @relation(fields: [bookingId], references: [id], onDelete: Cascade)
  type         NotificationType
  channel      String           @default("TELEGRAM")
  status       String           @default("SENT") // SENT | FAILED
  errorMessage String?
  sentAt       DateTime         @default(now())

  @@unique([bookingId, type])
  @@index([type, sentAt])
}

model TelegramBotSession {
  chatId         String   @id
  awaitingReview String?  // bookingId, для которого бот ждёт текстовый комментарий
  updatedAt      DateTime @updatedAt
}

model ShopSettings {
  id                   String   @id @default("default")
  name                 String   @default("NOIR & BLADE")
  tagline              String   @default("Премиальный барбершоп и мужская культура")
  phone                String
  address              String
  workHoursText        String   // "Ежедневно, 10:00 — 22:00"
  timezone             String   @default("Europe/Moscow")
  slotStepMin          Int      @default(30)
  minCancelLeadMin     Int      @default(120)
  mapLat               Float?
  mapLng               Float?
  mapEmbedUrl          String?
  telegramBotUsername  String
  instagramUrl         String?
  updatedAt            DateTime @updatedAt
}
```

---

## 4. Аутентификация, авторизация и безопасность

### 4.1. Персонал (`ADMIN` и `BARBER`)
- Хранение паролей: `bcryptjs.hash(password, 10)`.
- Выпуск сессии (`POST /api/auth/login`):
  - Проверка `User.email`, `User.isActive === true`, `bcryptjs.compare`.
  - Подпись JWT через `jose` (`HS256`, секрет `JWT_SECRET`, срок действия `7d`). Payload: `{ sub: user.id, role: user.role, barberId: user.barber?.id ?? null }`.
  - Установка cookie `bs_session`: `httpOnly: true`, `sameSite: 'lax'`, `secure: process.env.NODE_ENV === 'production'`, `path: '/'`.
- `src/middleware.ts`: проверяет наличие и валидность JWT на маршрутах `/admin/*` и `/cabinet/*`:
  - Нет токена → редирект на `/login?next=<path>`.
  - `role === 'BARBER'` пытается открыть `/admin/*` → редирект на `/cabinet`.
- **Серверные проверки в каждом API-обработчике:**
  - `requireAuth(req, ['ADMIN'])` — для `/api/admin/*`.
  - `requireAuth(req, ['BARBER', 'ADMIN'])` — для `/api/cabinet/*`; при `role === 'BARBER'` запросы принудительно ограничиваются `session.barberId`.

### 4.2. Клиенты в Telegram Mini App (`/api/tg/*`)
- Клиент передаёт заголовок `x-telegram-init-data: <window.Telegram.WebApp.initData>`.
- Алгоритм `validateTelegramInitData(initData, botToken)`:
  1. Распарсить query-строку (`URLSearchParams`), извлечь `hash` и удалить его из набора.
  2. Отсортировать оставшиеся пары по ключу, склеить через `\n` в формате `key=value` → `dataCheckString`.
  3. Вычислить `secretKey = HMAC_SHA256(key = "WebAppData", data = botToken)`.
  4. Вычислить `computedHash = HMAC_SHA256(key = secretKey, data = dataCheckString).hex`.
  5. Сравнить `computedHash` и `hash` через `crypto.timingSafeEqual`.
  6. Проверить свежесть `auth_date` (не старше 24 часов).
  7. Распарсить `user` (`id`, `first_name`, `last_name`, `username`).
- Если `initData` отсутствует/невалиден → `401 Unauthorized`.

### 4.3. Защита Webhook и Cron
- `POST /api/telegram/webhook`: проверка заголовка `x-telegram-bot-api-secret-token === process.env.TELEGRAM_WEBHOOK_SECRET` (через `timingSafeEqual`).
- `GET|POST /api/cron/notifications`: проверка `Authorization: Bearer <CRON_SECRET>` либо подписи Upstash QStash (при использовании QStash).

---

## 5. Алгоритм расчёта слотов и защита от двойных бронирований

### 5.1. Расчёт свободных слотов (`src/lib/slots.ts`)
Вход: `barberId` (или `"any"`), `serviceId`, `date` (`YYYY-MM-DD` в `ShopSettings.timezone`).
1. Определить эффективную длительность услуги (`BarberService.customDurationMin ?? Service.durationMin`) и цену (`BarberService.customPriceRub ?? Service.priceRub`).
2. Получить `WorkingSchedule` для `dayOfWeek` этой даты. Если записи нет или `isDayOff === true` → вернуть `[]`.
3. Сформировать интервал рабочего дня `[workStartUTC, workEndUTC]` с учётом `ShopSettings.timezone`.
4. Получить все `TimeBlock` и все `Booking` со статусами `PENDING | CONFIRMED | COMPLETED`, пересекающиеся с рабочим днём.
5. Идти от `workStartUTC` до `workEndUTC - durationMin` с шагом `ShopSettings.slotStepMin`:
   - Кандидат `[slotStart, slotEnd]`.
   - Исключить слоты, которые начинаются раньше `now + 15 min` (если дата — сегодня).
   - Исключить слоты, пересекающиеся с любым занятым интервалом (`busyStart < slotEnd && busyEnd > slotStart`).
6. Для режима `"any"` (любой мастер): объединить доступные слоты всех активных мастеров, оказывающих услугу, и для каждого слота сохранить список подходящих `barberId` (при создании записи выбрать мастера с наименьшей загрузкой в этот день).
7. **Ближайший свободный слот мастера**: просканировать до 14 ближайших дней для минимальной активной услуги мастера и вернуть первый доступный `startAt`.

### 5.2. Защита от гонок (Anti-Double-Booking)
Создание и перенос записи выполняются внутри `prisma.$transaction`:
1. Заблокировать строку мастера: `await tx.$executeRaw` (`SELECT id FROM "Barber" WHERE id = ${barberId} FOR UPDATE`).
2. Повторно проверить, что интервал `[startAt, endAt]` попадает в рабочий график мастера и не пересекается ни с `TimeBlock`, ни с `Booking` (`status IN ('PENDING', 'CONFIRMED', 'COMPLETED')`, исключая саму запись при переносе).
3. Если есть пересечение — выбросить ошибку `SlotUnavailableError` → API вернёт `409 Conflict` с сообщением «К сожалению, это время только что заняли. Выберите другой слот».
4. Создать/обновить запись, зафиксировав `priceRub`, `durationMin`, уникальный `code` и `telegramLinkToken`.

---

## 6. Спецификация API Endpoints

### Публичные и клиентские
- `GET /api/services` — категории с активными услугами.
- `GET /api/barbers` — активные барберы с рейтингом, числом отзывов и `nextAvailableSlot`.
- `GET /api/barbers/[slug]` — полные данные мастера, портфолио, услуги с индивидуальными ценами, опубликованные отзывы и ближайшие слоты.
- `GET /api/slots?serviceId=...&barberId=...&date=YYYY-MM-DD` — список свободных слотов.
- `POST /api/bookings` — создание записи с сайта (или Mini App при передаче валидного `x-telegram-init-data`): валидация Zod, нормализация телефона, `upsert` клиента, транзакционная проверка слота, возврат `{ booking, telegramDeepLink }`.

### Telegram Mini App (`/api/tg/*`, требуется валидный `x-telegram-init-data`)
- `GET /api/tg/bookings` — список предстоящих и прошлых записей клиента по `telegramUserId` / `telegramChatId`.
- `PATCH /api/tg/bookings/[id]/reschedule` — перенос своей записи (транзакционно + проверка `minCancelLeadMin`, сброс напоминаний `REMINDER_24H`/`REMINDER_1H` + уведомления клиенту и мастеру).
- `POST /api/tg/bookings/[id]/cancel` — отмена своей записи (+ уведомления).
- `POST /api/tg/reviews` — создание/обновление отзыва по завершённой записи.

### Авторизация персонала
- `POST /api/auth/login` — вход (`email`, `password`).
- `POST /api/auth/logout` — очистка cookie.
- `GET /api/auth/me` — текущий пользователь и связанный профиль мастера.

### Личный кабинет мастера (`/api/cabinet/*`, роль `BARBER` или `ADMIN`)
- `GET /api/cabinet/bookings?date=...&status=...` — записи только текущего мастера.
- `PATCH /api/cabinet/bookings/[id]` — смена статуса своей записи (`CONFIRMED`, `COMPLETED`, `NO_SHOW`, `CANCELLED`). При переводе в `COMPLETED` немедленно ставит/отправляет запрос отзыва (если не был отправлен ранее).
- `GET / PUT /api/cabinet/schedule` — свой недельный график.
- `GET / POST /api/cabinet/time-blocks`, `DELETE /api/cabinet/time-blocks/[id]` — свои перерывы/отгулы.
- `GET / PATCH /api/cabinet/profile` — описание, подход, теги, фото.
- `POST / DELETE /api/cabinet/portfolio` — портфолио мастера.
- `GET /api/cabinet/reviews` — отзывы о мастере.
- `POST /api/cabinet/telegram-link` — генерация нового `telegramLinkToken` для привязки Telegram мастера.

### Админ-панель (`/api/admin/*`, только роль `ADMIN`)
- `GET /api/admin/dashboard` — KPI и сводка по всем мастерам.
- `GET / POST /api/admin/bookings`, `GET / PATCH / DELETE /api/admin/bookings/[id]` — полный контроль записей всех мастеров (в т.ч. ручное создание, смена мастера, перенос, смена статуса).
- `GET / POST /api/admin/barbers`, `GET / PATCH / DELETE /api/admin/barbers/[id]` — CRUD мастеров, учётных записей `User` (`BARBER`), индивидуальных цен `BarberService`.
- `GET / PUT /api/admin/schedules` — расписание любого мастера.
- `GET / POST / DELETE /api/admin/time-blocks` — блокировки времени для любого мастера.
- `GET / POST / PATCH / DELETE /api/admin/services` и `/api/admin/service-categories` — CRUD каталога услуг.
- `GET / PATCH /api/admin/clients` — список, поиск, заметки по клиентам.
- `GET /api/admin/reviews`, `PATCH / DELETE /api/admin/reviews/[id]` — модерация отзывов.
- `GET / PATCH /api/admin/settings` — настройки барбершопа.

### Telegram & Cron
- `POST /api/telegram/webhook` — вход для обновлений `grammY`.
- `GET|POST /api/cron/notifications` — фоновая проверка и отправка напоминаний 24ч / 1ч / отзывов через 30 мин после завершения.

---

## 7. Telegram-бот и идемпотентный Cron уведомлений

### 7.1. Команды и deep links
- `/start` → приветствие + reply-меню (`Записаться` → `web_app` URL `/tg`, `Мои записи`, `Контакты`).
- `/start booking_<token>` → поиск `Booking` по `telegramLinkToken`, сохранение `telegramChatId` в `Booking` и `Client`, отправка карточки записи.
- `/start barber_<token>` → поиск `Barber` по `telegramLinkToken`, привязка `telegramChatId` и `telegramUsername` к мастеру.

### 7.2. Callback-кнопки уведомлений
- `confirm_booking:<bookingId>` → статус `CONFIRMED`, обновление клавиатуры/текста сообщения, уведомление мастеру.
- `cancel_booking:<bookingId>` → проверка прав владельца и `minCancelLeadMin`, статус `CANCELLED`, уведомление мастеру.
- `reschedule_booking:<bookingId>` → URL-кнопка `web_app` на `/tg?action=reschedule&bookingId=<id>`.
- `rate_booking:<bookingId>:<1..5>` → `upsert` в `Review` (рейтинг + привязка к `barberId`/`clientId`), запись `awaitingReview = bookingId` в `TelegramBotSession`, сообщение «Спасибо за оценку! Напишите, пожалуйста, короткий комментарий или нажмите „Пропустить“».
- `skip_review:<bookingId>` → очистка `TelegramBotSession.awaitingReview`, благодарность.
- Текстовое сообщение при активном `TelegramBotSession.awaitingReview` → обновление `Review.comment`, очистка сессии, благодарность.

### 7.3. Логика `/api/cron/notifications` (запуск каждые 5–10 минут)
1. **За 24 часа (`REMINDER_24H`):** активные записи (`PENDING` / `CONFIRMED`) с `telegramChatId IS NOT NULL` и `startAt` в интервале `[now + 23h, now + 24h30m]`, у которых ещё нет `NotificationLog` с `type = REMINDER_24H`.
2. **За 1 час (`REMINDER_1H`):** активные записи (`PENDING` / `CONFIRMED`) с `telegramChatId IS NOT NULL` и `startAt` в интервале `[now + 30m, now + 1h15m]`, у которых ещё нет `NotificationLog` с `type = REMINDER_1H`.
3. **Запрос отзыва (`REVIEW_REQUEST`):** записи с `telegramChatId IS NOT NULL`, `status IN ('CONFIRMED', 'COMPLETED')`, у которых `review IS NULL`, ещё нет `NotificationLog` с `type = REVIEW_REQUEST`, и выполняется условие: либо `status === 'COMPLETED'`, либо `endAt <= now - 30 min` (не старше 48 часов).
4. **Защита от дублей:** перед отправкой выполняется атомарная попытка создания записи в `NotificationLog` (уникальность `(bookingId, type)`). При ошибке `P2002` (unique constraint) запись пропускается; при ошибке Telegram API сохраняется `status = "FAILED"` и `errorMessage`.
5. **Перенос записи:** при переносе на новое время в будущем записи `NotificationLog` типов `REMINDER_24H` и `REMINDER_1H` для этого `bookingId` удаляются, чтобы клиент получил актуальные напоминания к новой дате.

---

## 8. Переменные окружения (`.env.example`)

```env
# База данных Neon (PostgreSQL)
DATABASE_URL="postgresql://user:pass@ep-xxx-pooler.region.aws.neon.tech/neondb?sslmode=require"
DIRECT_URL="postgresql://user:pass@ep-xxx.region.aws.neon.tech/neondb?sslmode=require"

# Авторизация персонала
JWT_SECRET="generate-strong-64-char-secret"

# Приложение
NEXT_PUBLIC_APP_URL="https://your-domain.vercel.app"
NEXT_PUBLIC_TELEGRAM_BOT_USERNAME="your_barbershop_bot"

# Telegram Bot (grammY)
TELEGRAM_BOT_TOKEN="123456789:ABCDEF..."
TELEGRAM_WEBHOOK_SECRET="generate-random-secret"

# Cron
CRON_SECRET="generate-random-cron-secret"
```

---

## 9. Архитектура деплоя

- **Vercel:** автоматический деплой Next.js из GitHub-репозитория; все переменные окружения задаются в Project Settings → Environment Variables.
- **Neon:** основная ветка PostgreSQL (`main`), `DATABASE_URL` через connection pooler (`-pooler`) для serverless-функций, `DIRECT_URL` для `prisma migrate deploy`.
- **Telegram Webhook:** однократный вызов `https://api.telegram.org/bot<TOKEN>/setWebhook?url=https://<DOMAIN>/api/telegram/webhook&secret_token=<TELEGRAM_WEBHOOK_SECRET>`.
- **Планировщик Cron:** внешний сервис (**Upstash QStash** или **cron-job.org**) каждые **10 минут** вызывает `POST/GET https://<DOMAIN>/api/cron/notifications` с заголовком `Authorization: Bearer <CRON_SECRET>`.
