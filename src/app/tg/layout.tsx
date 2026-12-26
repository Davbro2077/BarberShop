import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { TelegramThemeProvider } from "@/components/tg/TelegramThemeProvider";

export const metadata: Metadata = {
  title: "Telegram Mini App — NOIR & BLADE",
  description: "Быстрая запись и управление визитами в Telegram Mini App.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function TelegramLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <Script
        src="https://telegram.org/js/telegram-web-app.js"
        strategy="beforeInteractive"
      />
      <TelegramThemeProvider>{children}</TelegramThemeProvider>
    </>
  );
}
