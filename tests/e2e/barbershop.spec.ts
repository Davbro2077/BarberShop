import { expect, test } from "@playwright/test";

test.describe("NOIR & BLADE — E2E сценарии", () => {
  test("Публичный сайт: главная, мастера, страница мастера с Lightbox и онлайн-запись", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(page.getByText("NOIR & BLADE").first()).toBeVisible();

    await page.goto("/services");
    await expect(page.getByRole("heading", { name: "Услуги и стоимость" })).toBeVisible();

    await page.goto("/barbers/artem-volkov");
    await expect(
      page.getByRole("heading", { name: "Артём Волков", exact: true }),
    ).toBeVisible();

    // Открытие Lightbox по клику на первую работу портфолио
    await page.getByRole("button", { name: /Низкий фейд/i }).click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toBeHidden();

    // Онлайн-запись с предвыбором мастера и услуги через query-параметры
    await page.goto("/booking?barber=artem-volkov&service=mens-haircut");
    await expect(page.getByText("3. Выберите дату и время")).toBeVisible();
  });

  test("RBAC защита: неавторизованный редирект, вход ADMIN и ограничение BARBER", async ({
    page,
  }) => {
    // Без сессии /admin редиректит на /login
    await page.goto("/admin");
    await expect(page).toHaveURL(/\/login/);

    // Вход как Мастер (BARBER)
    await page.getByRole("button", { name: "Как Мастер" }).click();
    await expect(page).toHaveURL(/\/cabinet/);
    await expect(page.getByRole("heading", { name: "Мои записи" })).toBeVisible();

    // Попытка мастера открыть /admin -> редирект обратно в /cabinet
    await page.goto("/admin");
    await expect(page).toHaveURL(/\/cabinet/);

    // Выход и вход как Админ (ADMIN)
    await page.getByRole("button", { name: /Выйти/i }).first().click();
    await expect(page).toHaveURL(/\/login/);

    await page.getByRole("button", { name: "Как Админ" }).click();
    await expect(page).toHaveURL(/\/admin/);
    await expect(
      page.getByRole("heading", { name: "Дашборд администратора" }),
    ).toBeVisible();
  });

  test("Telegram Mini App (/tg) и API проверки", async ({ page, request }) => {
    await page.goto("/tg");
    await expect(page.getByText("Telegram Mini App")).toBeVisible();

    const slotsRes = await request.get(
      "/api/slots?service=mens-haircut&barber=artem-volkov&date=2026-12-27",
    );
    expect(slotsRes.status()).toBe(200);
    const slotsJson = await slotsRes.json();
    expect(Array.isArray(slotsJson.slots)).toBe(true);

    const cronRes = await request.get("/api/cron/notifications");
    expect(cronRes.status()).toBe(200);
    const cronJson = await cronRes.json();
    expect(cronJson.ok).toBe(true);
  });
});
