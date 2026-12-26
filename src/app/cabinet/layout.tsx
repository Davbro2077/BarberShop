import {
  DashboardShell,
  type DashboardNavItem,
} from "@/components/dashboard/DashboardShell";

const CABINET_NAV: DashboardNavItem[] = [
  { href: "/cabinet", label: "Мои записи", icon: "calendar" },
  { href: "/cabinet/schedule", label: "График и перерывы", icon: "clock" },
  { href: "/cabinet/profile", label: "Профиль и портфолио", icon: "profile" },
  { href: "/cabinet/reviews", label: "Мои отзывы", icon: "star" },
];

export default function CabinetLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <DashboardShell
      roleBadge="Кабинет мастера"
      userName="Артём Волков"
      userSubtitle="Brand Barber • Telegram привязан"
      navItems={CABINET_NAV}
    >
      {children}
    </DashboardShell>
  );
}
