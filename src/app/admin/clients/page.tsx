"use client";

import { Search, Send } from "lucide-react";
import { useState } from "react";
import { INITIAL_CLIENTS } from "@/data/admin-mock-data";
import { formatPrice } from "@/lib/format";

export default function AdminClientsPage() {
  const [search, setSearch] = useState("");

  const filtered = INITIAL_CLIENTS.filter((c) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      c.name.toLowerCase().includes(q) ||
      c.phone.toLowerCase().includes(q) ||
      (c.telegramUsername?.toLowerCase().includes(q) ?? false)
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-[0.22em] text-gold">
            CRM
          </span>
          <h1 className="mt-1 font-serif text-3xl font-semibold text-ivory sm:text-4xl">
            База клиентов
          </h1>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Имя, телефон или @telegram..."
            className="w-full rounded-xl border border-white/15 bg-charcoal py-2.5 pl-9 pr-4 text-xs text-ivory placeholder:text-muted focus:border-gold focus:outline-none"
          />
        </div>
      </div>

      <div className="overflow-x-auto rounded-3xl border border-white/10 bg-charcoal p-5">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-white/10 text-muted">
              <th className="pb-3 pr-4">Клиент</th>
              <th className="pb-3 pr-4">Telegram</th>
              <th className="pb-3 pr-4">Визитов</th>
              <th className="pb-3 pr-4">Общая сумма</th>
              <th className="pb-3 pr-4">Любимый мастер</th>
              <th className="pb-3">Заметка</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {filtered.map((client) => (
              <tr key={client.id}>
                <td className="py-3.5 pr-4">
                  <p className="font-semibold text-ivory">{client.name}</p>
                  <p className="text-[11px] text-muted">{client.phone}</p>
                </td>
                <td className="py-3.5 pr-4">
                  {client.telegramLinked ? (
                    <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/35 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] text-emerald-300">
                      <Send className="h-3 w-3" />
                      {client.telegramUsername ?? "Подключён"}
                    </span>
                  ) : (
                    <span className="text-muted">Не привязан</span>
                  )}
                </td>
                <td className="py-3.5 pr-4 font-semibold text-ivory">
                  {client.visitsCount}
                </td>
                <td className="py-3.5 pr-4 font-semibold text-gold">
                  {formatPrice(client.totalSpentRub)}
                </td>
                <td className="py-3.5 pr-4 text-ivory/85">
                  {client.favoriteBarber}
                </td>
                <td className="py-3.5 text-muted">{client.notes ?? "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
