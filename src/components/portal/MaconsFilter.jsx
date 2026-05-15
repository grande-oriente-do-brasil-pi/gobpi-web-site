"use client";

import { useState } from "react";
import Link from "next/link";
import { Search, Pencil } from "lucide-react";

const DEGREE_BADGE = {
  Mestre: "bg-primary/10 text-primary",
  Companheiro: "bg-blue-50 text-blue-700",
  Aprendiz: "bg-gray-100 text-gray-600",
};

const DEGREES = ["Aprendiz", "Companheiro", "Mestre"];

export default function MaconsFilter({ members }) {
  const [query, setQuery] = useState("");
  const [degree, setDegree] = useState("");

  const q = query.toLowerCase().trim();
  const filtered = members.filter((m) => {
    const matchesQuery =
      !q ||
      m.name.toLowerCase().includes(q) ||
      m.id.toLowerCase().includes(q) ||
      m.lodges?.some(
        (l) =>
          l.name.toLowerCase().includes(q) ||
          l.id.toLowerCase().includes(q)
      );
    const matchesDegree = !degree || m.degree === degree;
    return matchesQuery && matchesDegree;
  });

  return (
    <div className="space-y-4">
      <div className="flex gap-3">
        <div className="relative flex-1">
          <Search size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar por nome, CIM, nome ou ID da loja..."
            className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm text-primary focus:outline-none focus:ring-2 focus:ring-gold/30 focus:border-gold transition-colors bg-white"
          />
        </div>
        <select
          value={degree}
          onChange={(e) => setDegree(e.target.value)}
          className="border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-primary focus:outline-none focus:ring-2 focus:ring-gold/30 focus:border-gold transition-colors bg-white"
        >
          <option value="">Todos os graus</option>
          {DEGREES.map((d) => <option key={d} value={d}>{d}</option>)}
        </select>
      </div>

      {filtered.length === 0 ? (
        <p className="text-center py-10 text-sm text-gray-400">Nenhum resultado encontrado.</p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-gray-100 shadow-sm">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500 border-b border-gray-100">
              <tr>
                <th className="px-5 py-3 text-left">CIM</th>
                <th className="px-5 py-3 text-left">Nome</th>
                <th className="px-5 py-3 text-left">Grau</th>
                <th className="px-5 py-3 text-left">Status</th>
                <th className="px-5 py-3 text-left">E-mail</th>
                <th className="px-5 py-3 text-left">Telefone</th>
                <th className="px-5 py-3 text-left">Lojas</th>
                <th className="px-5 py-3 text-left">Cargo GOB-PI</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.map((m) => (
                <tr key={m.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-5 py-3 font-mono text-gray-500">{m.id}</td>
                  <td className="px-5 py-3 font-medium text-primary">{m.name}</td>
                  <td className="px-5 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${DEGREE_BADGE[m.degree] ?? "bg-gray-100 text-gray-600"}`}>
                      {m.degree}
                    </span>
                  </td>
                  <td className="px-5 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${m.status === "active" ? "bg-green-50 text-green-700" : "bg-red-50 text-red-600"}`}>
                      {m.status === "active" ? "Ativo" : "Inativo"}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-gray-500">{m.email ?? "—"}</td>
                  <td className="px-5 py-3 text-gray-500">{m.telephone_number ?? "—"}</td>
                  <td className="px-5 py-3">
                    {m.lodges?.length > 0 ? (
                      <div className="flex flex-col gap-1">
                        {m.lodges.map((l) => (
                          <span key={l.id} className="text-xs text-gray-600">
                            {l.is_primary && <span className="text-gold font-bold mr-1">★</span>}
                            {l.name}
                            {l.position && <span className="text-gray-400 ml-1">({l.position})</span>}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <span className="text-gray-400">—</span>
                    )}
                  </td>
                  <td className="px-5 py-3 text-xs text-gray-600">
                    {m.gob_position ?? <span className="text-gray-400">—</span>}
                  </td>
                  <td className="px-5 py-3">
                    <Link
                      href={`/portal/macons/${m.id}`}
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
