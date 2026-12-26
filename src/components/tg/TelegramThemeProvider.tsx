"use client";

import { useEffect, useState } from "react";

interface TelegramThemeParams {
  bg_color?: string;
  secondary_bg_color?: string;
  text_color?: string;
  hint_color?: string;
  button_color?: string;
  button_text_color?: string;
}

interface TelegramWebApp {
  ready: () => void;
  expand: () => void;
  colorScheme?: "dark" | "light";
  themeParams?: TelegramThemeParams;
  initDataUnsafe?: {
    user?: {
      id: number;
      first_name: string;
      last_name?: string;
      username?: string;
    };
  };
}

declare global {
  interface Window {
    Telegram?: {
      WebApp?: TelegramWebApp;
    };
  }
}

export function TelegramThemeProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [tgUserName, setTgUserName] = useState<string | null>(null);

  useEffect(() => {
    const webApp = window.Telegram?.WebApp;
    if (!webApp) return;

    webApp.ready();
    webApp.expand();

    const params = webApp.themeParams;
    const root = document.documentElement;
    if (params?.bg_color) root.style.setProperty("--tg-bg", params.bg_color);
    if (params?.secondary_bg_color) {
      root.style.setProperty("--tg-secondary-bg", params.secondary_bg_color);
    }
    if (params?.text_color) {
      root.style.setProperty("--tg-text", params.text_color);
    }
    if (params?.hint_color) {
      root.style.setProperty("--tg-hint", params.hint_color);
    }
    if (params?.button_color) {
      root.style.setProperty("--tg-button", params.button_color);
    }
    if (params?.button_text_color) {
      root.style.setProperty("--tg-button-text", params.button_text_color);
    }

    const user = webApp.initDataUnsafe?.user;
    if (user?.first_name) {
      setTgUserName(
        [user.first_name, user.last_name].filter(Boolean).join(" "),
      );
    }
  }, []);

  return (
    <div
      data-tg-user={tgUserName ?? "Гость Telegram"}
      className="min-h-screen"
      style={{
        backgroundColor: "var(--tg-bg, #09090b)",
        color: "var(--tg-text, #f5f2eb)",
      }}
    >
      {children}
    </div>
  );
}
