import { Suspense } from "react";
import { MiniAppShell } from "@/components/tg/MiniAppShell";

export default function TelegramMiniAppPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-obsidian text-sm text-muted">
          Загрузка Mini App...
        </div>
      }
    >
      <MiniAppShell />
    </Suspense>
  );
}
