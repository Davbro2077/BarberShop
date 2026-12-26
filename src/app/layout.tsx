import type { Metadata } from "next";
import { Cormorant_Garamond, Manrope } from "next/font/google";
import "./globals.css";

const manrope = Manrope({
  subsets: ["latin", "cyrillic"],
  variable: "--font-manrope",
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin", "cyrillic"],
  variable: "--font-cormorant",
  weight: ["500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "NOIR & BLADE — Премиальный барбершоп в Москве",
    template: "%s | NOIR & BLADE",
  },
  description:
    "Мужские стрижки, архитектура бороды, королевское бритьё и онлайн-запись 24/7 через сайт и Telegram.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ru"
      className={`${manrope.variable} ${cormorant.variable} dark`}
    >
      <body className="min-h-screen bg-obsidian text-ivory font-sans antialiased">
        {children}
      </body>
    </html>
  );
}
