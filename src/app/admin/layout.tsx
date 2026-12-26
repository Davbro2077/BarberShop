import {
  DashboardShell,
  type DashboardNavItem,
} from "@/components/dashboard/DashboardShell";

const ADMIN_NAV: DashboardNavItem[] = [
  { href: "/admin", label: "Дашборд", icon: "dashboard" },
  { href: "/admin/bookings", label: "Записи всех мастеров", icon: "calendar" },
  { href: "/admin/barbers", label: "Мастера и аккаунты", icon: "profile" },
  { href: "/admin/schedules", label: "Графики работы", icon: "clock" },
  { href: "/admin/services", label: "Услуги и цены", icon: "scissors" },
  { href: "/admin/clients", label: "Клиенты", icon: "users" },
  { href: "/admin/reviews", label: "Отзывы", icon: "star" },
  { href: "/admin/settings", label: "Настройки", icon: "settings" },
];

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <DashboardShell
      roleBadge="Админ-панель"
      userName="Администратор"
      userSubtitle="Полный доступ • Все мастера"
      navItems={ADMIN_NAV}
    >
      {children}
    </DashboardShell>
  );
}
