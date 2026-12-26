"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, Loader2, Lock, Mail, Scissors, Shield, User } from "lucide-react";
import { Suspense, useState } from "react";
import { SHOP_INFO } from "@/data/mock-data";

function LoginFormInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const performLogin = async (loginEmail: string, loginPassword: string) => {
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: loginEmail, password: loginPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Не удалось войти");
        return;
      }

      const role = data.user?.role;
      if (nextPath && nextPath.startsWith("/")) {
        if (nextPath.startsWith("/admin") && role !== "ADMIN") {
          router.push("/cabinet");
        } else {
          router.push(nextPath);
        }
      } else {
        router.push(role === "ADMIN" ? "/admin" : "/cabinet");
      }
      router.refresh();
    } catch {
      setError("Ошибка сети. Попробуйте ещё раз.");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setError("Введите email и пароль.");
      return;
    }
    await performLogin(email, password);
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-obsidian px-4 py-12">
      <div className="w-full max-w-md">
        <Link
          href="/"
          className="mb-8 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted transition hover:text-gold"
        >
          <ArrowLeft className="h-4 w-4" />
          На сайт
        </Link>

        <div className="rounded-3xl border border-white/10 bg-charcoal p-7 sm:p-9">
          <div className="flex flex-col items-center text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-full border border-gold/40 bg-gold/10 text-gold">
              <Scissors className="h-6 w-6" />
            </span>
            <h1 className="mt-4 font-serif text-3xl font-semibold text-ivory">
              {SHOP_INFO.name}
            </h1>
            <p className="mt-1 text-xs uppercase tracking-[0.22em] text-gold">
              Вход для персонала
            </p>
          </div>

          <form onSubmit={handleSubmit} className="mt-8 space-y-4">
            <div>
              <label
                htmlFor="login-email"
                className="block text-xs font-semibold uppercase tracking-wider text-ivory/80"
              >
                Email
              </label>
              <div className="relative mt-2">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                <input
                  id="login-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@noirblade.ru"
                  className="w-full rounded-xl border border-white/15 bg-obsidian py-3 pl-10 pr-4 text-sm text-ivory placeholder:text-muted focus:border-gold focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block text-xs font-semibold uppercase tracking-wider text-ivory/80"
              >
                Пароль
              </label>
              <div className="relative mt-2">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                <input
                  id="login-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-white/15 bg-obsidian py-3 pl-10 pr-4 text-sm text-ivory placeholder:text-muted focus:border-gold focus:outline-none"
                />
              </div>
            </div>

            {error && (
              <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-300">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-gold py-3.5 text-xs font-bold uppercase tracking-[0.16em] text-obsidian transition hover:bg-gold-light disabled:opacity-60"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              Войти
            </button>
          </form>

          <div className="mt-7 border-t border-white/10 pt-5">
            <p className="text-center text-[11px] uppercase tracking-wider text-muted">
              Быстрый вход (JWT httpOnly cookie)
            </p>
            <div className="mt-3 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled={loading}
                onClick={() => performLogin("admin@noirblade.ru", "Admin123!")}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-gold/35 bg-gold/10 px-3 py-2.5 text-xs font-semibold text-gold transition hover:bg-gold hover:text-obsidian disabled:opacity-50"
              >
                <Shield className="h-3.5 w-3.5" />
                Как Админ
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={() => performLogin("artem@noirblade.ru", "Barber123!")}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2.5 text-xs font-semibold text-ivory transition hover:border-gold/50 hover:text-gold disabled:opacity-50"
              >
                <User className="h-3.5 w-3.5" />
                Как Мастер
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-obsidian text-sm text-muted">
          Загрузка...
        </div>
      }
    >
      <LoginFormInner />
    </Suspense>
  );
}
