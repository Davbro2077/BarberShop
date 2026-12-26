# Пошаговое руководство по деплою NOIR & BLADE

## 1. База данных Neon (PostgreSQL)

1. Откройте [https://console.neon.tech](https://console.neon.tech) и войдите через GitHub/Google.
2. Нажмите **New Project**, задайте имя `barbershop`, регион `AWS Europe (Frankfurt)` и нажмите **Create project**.
3. Нажмите **Connect** → вкладка **Connection string**:
   - С включённым **Connection pooling** скопируйте строку → это `DATABASE_URL`.
   - С выключенным **Connection pooling** скопируйте строку → это `DIRECT_URL`.
4. Локально создайте файл `.env` (по образцу `.env.example`), вставьте `DATABASE_URL` и `DIRECT_URL`, и примените схему + стартовые данные:
   ```powershell
   npm run db:push
   npm run db:seed
   ```

---

## 2. Деплой на Vercel

1. Откройте [https://vercel.com](https://vercel.com) и войдите через свой GitHub.
2. Нажмите **Add New...** → **Project**.
3. Найдите репозиторий `BarberShop` в списке и нажмите **Import**.
4. Раскройте секцию **Environment Variables** и добавьте все переменные из `.env.example`:
   - `DATABASE_URL` — строка Neon с `-pooler`
   - `DIRECT_URL` — прямая строка Neon без `-pooler`
   - `JWT_SECRET` — случайная строка 64 символа
   - `NEXT_PUBLIC_APP_URL` — URL вашего деплоя (после первого деплоя укажите реальный `https://<ваш-домен>.vercel.app`)
   - `NEXT_PUBLIC_TELEGRAM_BOT_USERNAME` — username бота без `@`
   - `TELEGRAM_BOT_TOKEN` — токен от `@BotFather`
   - `TELEGRAM_WEBHOOK_SECRET` — случайный секрет 32+ символа
   - `CRON_SECRET` — случайный секрет 32+ символа
5. Нажмите **Deploy** и дождитесь статуса **Ready**.
6. Если URL стал известен только после первого деплоя — перейдите в **Settings → Environment Variables**, обновите `NEXT_PUBLIC_APP_URL` и нажмите **Deployments → Redeploy**.

---

## 3. Регистрация Telegram Webhook

Откройте в браузере (или выполните через `curl`) URL, подставив свои значения:

```text
https://api.telegram.org/bot<TELEGRAM_BOT_TOKEN>/setWebhook?url=https://<ваш-домен>.vercel.app/api/telegram/webhook&secret_token=<TELEGRAM_WEBHOOK_SECRET>
```

В ответе должно вернуться `{"ok":true,"result":true,"description":"Webhook was set"}`.

---

## 4. Настройка внешнего планировщика Cron (`/api/cron/notifications`)

### Вариант А: cron-job.org (бесплатно, 2 минуты)
1. Зарегистрируйтесь на [https://cron-job.org](https://cron-job.org) и войдите в панель.
2. Нажмите **CREATE CRONJOB**.
3. Заполните поля:
   - **Title:** `NOIR & BLADE Notifications`
   - **URL:** `https://<ваш-домен>.vercel.app/api/cron/notifications`
   - **Execution schedule:** выберите **Every 10 minutes** (`*/10 * * * *`).
4. Перейдите на вкладку **ADVANCED** → раздел **Headers** → нажмите **+ ADD**:
   - **Key:** `Authorization`
   - **Value:** `Bearer <ваш CRON_SECRET>`
5. Нажмите **CREATE** (и можно нажать **TEST RUN**, чтобы убедиться, что сервер отвечает `200 OK` с JSON `{ "ok": true, ... }`).

### Вариант Б: Upstash QStash
1. Откройте [https://console.upstash.com](https://console.upstash.com) → раздел **QStash** → вкладка **Schedules**.
2. Нажмите **Create Schedule**:
   - **Destination URL:** `https://<ваш-домен>.vercel.app/api/cron/notifications`
   - **Cron Expression:** `*/10 * * * *`
   - **Headers:** `Authorization: Bearer <ваш CRON_SECRET>`
3. Сохраните расписание.
