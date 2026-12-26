"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Calendar,
  CalendarClock,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Menu,
  Scissors,
  Settings,
  Star,
  UserCircle,
  Users,
  X,
} from "lucide-react";
import { useState } from "react";
import { SHOP_INFO } from "@/data/mock-data";

export type DashboardIconName =
  | "dashboard"
  | "calendar"
  | "clock"
  | "scissors"
  | "users"
  | "star"
  | "profile"
  | "settings";

export interface DashboardNavItem {
  href: string;
  label: string;
  icon: DashboardIconName;
}

const ICONS: Record<DashboardIconName, React.ComponentType<{ className?: string }>> = {
  dashboard: LayoutDashboard,
  calendar: Calendar,
  clock: CalendarClock,
  scissors: Scissors,
  users: Users,
  star: Star,
  profile: UserCircle,
  settings: Settings,
};

interface DashboardShellProps {
  roleBadge: string;
  userName: string;
  userSubtitle: string;
  navItems: DashboardNavItem[];
  children: React.ReactNode;
}

export function DashboardShell({
  roleBadge,
  userName,
  userSubtitle,
  navItems,
  children,
}: DashboardShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  };

  const renderNav = (onNavigate?: () => void) => (
    <nav className="space-y-1">
      {navItems.map((item) => {
        const Icon = ICONS[item.icon];
        const isRoot =
          item.href === "/admin" || item.href === "/cabinet";
        const isActive = isRoot
          ? pathname === item.href
          : pathname === item.href || pathname.startsWith(`${item.href}/`);

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
              isActive
                ? "bg-gold/15 text-gold"
                : "text-ivory/75 hover:bg-white/5 hover:text-ivory"
            }`}
          >
            <Icon className="h-4 w-4 shrink-0" />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="flex min-h-screen bg-obsidian text-ivory">
      {/* Десктопный сайдбар */}
      <aside className="hidden w-64 shrink-0 flex-col justify-between border-r border-white/10 bg-charcoal p-5 lg:flex">
        <div>
          <Link href="/" className="flex items-center gap-2.5 px-1">
            <span className="flex h-9 w-9 items-center justify-center rounded-full border border-gold/40 bg-gold/10 text-gold">
              <Scissors className="h-4 w-4" />
            </span>
            <div>
              <p className="font-serif text-lg font-semibold tracking-wider text-ivory">
                {SHOP_INFO.name}
              </p>
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-gold">
                {roleBadge}
              </p>
            </div>
          </Link>

          <div className="mt-7">{renderNav()}</div>
        </div>

        <div className="space-y-3 border-t border-white/10 pt-4">
          <div className="rounded-xl border border-white/10 bg-obsidian/70 p-3">
            <p className="truncate text-sm font-semibold text-ivory">
              {userName}
            </p>
            <p className="truncate text-xs text-muted">{userSubtitle}</p>
          </div>
          <div className="flex items-center justify-between gap-2 text-xs">
            <Link
              href="/"
              className="inline-flex items-center gap-1 text-muted transition hover:text-gold"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              На сайт
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1 text-muted transition hover:text-red-300"
            >
              <LogOut className="h-3.5 w-3.5" />
              Выйти
            </button>
          </div>
        </div>
      </aside>

      {/* Мобильная шторка */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-50 flex bg-black/75 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        >
          <div
            className="flex w-72 flex-col justify-between bg-charcoal p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="font-serif text-lg font-semibold text-gold">
                  {roleBadge}
                </span>
                <button
                  type="button"
                  onClick={() => setSidebarOpen(false)}
                  className="text-muted hover:text-ivory"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="mt-6">
                {renderNav(() => setSidebarOpen(false))}
              </div>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-2 text-xs text-muted hover:text-red-300"
            >
              <LogOut className="h-4 w-4" />
              Выйти из системы
            </button>
          </div>
        </div>
      )}

      {/* Основной контент */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 items-center justify-between border-b border-white/10 bg-charcoal/80 px-4 backdrop-blur-md lg:hidden">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            aria-label="Открыть навигацию"
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 text-ivory"
          >
            <Menu className="h-5 w-5" />
          </button>
          <span className="font-serif text-lg font-semibold tracking-wider">
            {SHOP_INFO.name} • <span className="text-gold">{roleBadge}</span>
          </span>
          <Link href="/" className="text-xs text-gold">
            Сайт
          </Link>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
