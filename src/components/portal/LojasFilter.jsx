"use client";

import { useState } from "react";
import Link from "next/link";
import { Search, Pencil } from "lucide-react";
import { normalize } from "@/lib/normalize";

export default function LojasFilter({ lodges }) {
  const [query, setQuery] = useState("");

  const q = normalize(query.trim());
  const filtered = lodges.filter((l) =>
    !q ||
    normalize(l.name).includes(q) ||
    String(l.id).includes(q)
  );

  return (
    <div className="space-y-4">
      <div className="relative">
        <Search size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar por nome ou ID da loja..."
          className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm text-primary focus:outline-none focus:ring-2 focus:ring-gold/30 focus:border-gold transition-colors bg-white"
        />
      </div>

      {filtered.length === 0 ? (
        <p className="text-center py-10 text-sm text-gray-400">Nenhum resultado encontrado.</p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-gray-100 shadow-sm">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500 border-b border-gray-100">
              <tr>
                <th className="px-5 py-3 text-left">ID</th>
                <th className="px-5 py-3 text-left">Nome</th>
                <th className="px-5 py-3 text-left">Rito</th>
                <th className="px-5 py-3 text-left">Status</th>
                <th className="px-5 py-3 text-left">Cidade</th>
                <th className="px-5 py-3 text-left">Estado</th>
                <th className="px-5 py-3 text-left">Dia / Freq.</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.map((l) => (
                <tr key={l.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-5 py-3 font-mono text-gray-500">{l.id}</td>
                  <td className="px-5 py-3 font-medium text-primary">{l.name}</td>
                  <td className="px-5 py-3 text-gray-600">{l.rite}</td>
                  <td className="px-5 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${l.status === "active" ? "bg-green-50 text-green-700" : "bg-red-50 text-red-600"}`}>
                      {l.status === "active" ? "Ativa" : "Inativa"}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-gray-500">{l.city ?? "—"}</td>
                  <td className="px-5 py-3 text-gray-500">{l.state ?? "—"}</td>
                  <td className="px-5 py-3 text-xs text-gray-500">
                    {l.meeting_day ?? "—"}
                    {l.meeting_frequency && <span className="text-gray-400 ml-1">/ {l.meeting_frequency}</span>}
                  </td>
                  <td className="px-5 py-3">
                    <Link
                      href={`/portal/lojas/${l.id}`}
                      prefetch={false}
                      className="inline-flex items-center gap-1 text-xs text-gold hover:text-gold-dark font-semibold transition-colors"
                    >
                      <Pencil size={12} /> Editar
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
