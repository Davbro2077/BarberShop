# CONTEXT — Текущее состояние проекта BarberShop (NOIR & BLADE)

- **Рабочая директория:** `d:\Learn\BarberShop`
- **GitHub репозиторий:** `https://github.com/Davbro2077/BarberShop` (ветка `main`)
- **Документация:** `PRD.md`, `SPEC.md`, `tasks.md`
- **Локальный dev-сервер:** запущен на `http://localhost:3000` (фоновая задача)

## Завершённые этапы
- **Шаг 1 (выполнен, запушен в GitHub):** Next.js 15 App Router, TypeScript, Tailwind CSS v4, тёмная дизайн-система (`obsidian`/`gold`), страницы `/`, `/services`, `/barbers`, `/barbers/[slug]` (с Lightbox, слотами, прайсом, отзывами), `/booking` (5 шагов + `?barber=...&service=...` + deep link Telegram), `/about`, `/contacts`.
- **Шаг 2 (выполнен):** Визуальная часть `/tg` (Telegram Mini App с `WebApp.themeParams`), `/login`, `/cabinet/*` (4 страницы), `/admin/*` (8 страниц, включая общую шахматку всех мастеров).
- **Шаг 3 (выполнен):** Prisma 6 + Neon PostgreSQL (`prisma/schema.prisma`, `prisma/seed.ts`, `src/lib/prisma.ts`, `src/lib/shop-data.ts`, `GET /api/services`, `/api/barbers`, `/api/barbers/[slug]`). Инструкция по Neon выдана пользователю; до вставки `DATABASE_URL` в `.env` работает безопасный fallback на демо-данные.
- **Шаг 4 (выполнен):** Авторизация персонала (`src/lib/jwt.ts`, `src/lib/auth.ts`, `POST /api/auth/login`, `logout`, `me`, `src/middleware.ts` с RBAC `ADMIN`/`BARBER`, `src/lib/telegram-auth.ts` HMAC-SHA256).
- **Шаг 5 (выполнен):** Движок расчёта слотов (`src/lib/slots.ts`, `GET /api/slots`), транзакционное бронирование с `FOR UPDATE` (`src/lib/bookings.ts`, `POST /api/bookings`), маршруты Mini App (`/api/tg/bookings`, `reschedule`, `cancel`, `reviews`), подключение `/booking`.
- **Шаг 6 (выполнен):** API Личного кабинета мастера (`/api/cabinet/*` с изоляцией `barberId`) и Админ-панели (`/api/admin/*`: bookings, barbers, services, clients, reviews, settings), подключение UI.

## Оставшиеся этапы
- **Шаг 7:** Единый Telegram-бот (`grammY`, `POST /api/telegram/webhook`), deep links (`booking_<token>`, `barber_<token>`), мгновенные уведомления клиенту и мастеру, сбор отзывов (1–5★ + комментарий через `TelegramBotSession`), идемпотентный cron `GET|POST /api/cron/notifications` через `NotificationLog(bookingId, type)`.
- **Шаг 8:** Подготовка к деплою (инструкции Vercel + Neon + QStash/cron-job.org), unit-тесты (`vitest`), финальное E2E-тестирование (`playwright`), финальный коммит и пуш в GitHub.
