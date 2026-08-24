"use client";

import { useState } from "react";
import Link from "next/link";
import { Search, Pencil } from "lucide-react";
import { normalize } from "@/lib/normalize";

const DEGREE_BADGE = {
  Mestre: "bg-primary/10 text-primary",
  Companheiro: "bg-blue-50 text-blue-700",
  Aprendiz: "bg-gray-100 text-gray-600",
};

const DEGREES = ["Aprendiz", "Companheiro", "Mestre"];

export default function MaconsFilter({ members }) {
  const [query, setQuery] = useState("");
  const [degree, setDegree] = useState("");

  const q = normalize(query.trim());
  const filtered = members.filter((m) => {
    const matchesQuery =
      !q ||
      normalize(m.name).includes(q) ||
      normalize(m.id).includes(q) ||
      m.lodges?.some(
        (l) =>
          normalize(l.name).includes(q) ||
          String(l.id).includes(q)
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
        <div className="rounded-xl border border-gray-100 shadow-sm overflow-hidden">
          <table className="w-full text-xs table-fixed">
            <colgroup>
              <col className="w-[22%] md:w-[6rem]" />
              <col className="w-[38%] md:w-[16%]" />
              <col className="w-[20%] md:w-[10rem]" />
              <col className="hidden md:table-column md:w-[5.5rem]" />
              <col className="hidden md:table-column md:w-[16%]" />
              <col className="hidden md:table-column md:w-[8rem]" />
              <col className="hidden md:table-column md:w-[18%]" />
              <col className="hidden md:table-column md:w-[18%]" />
              <col className="w-[20%] md:w-[4.5rem]" />
            </colgroup>
            <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500 border-b border-gray-100">
              <tr>
                <th className="px-3 py-2.5 text-left">CIM</th>
                <th className="px-3 py-2.5 text-left">Nome</th>
                <th className="px-3 py-2.5 text-left">Grau</th>
                <th className="hidden md:table-cell px-3 py-2.5 text-left">Status</th>
                <th className="hidden md:table-cell px-3 py-2.5 text-left">E-mail</th>
                <th className="hidden md:table-cell px-3 py-2.5 text-left">Telefone</th>
                <th className="hidden md:table-cell px-3 py-2.5 text-left">Lojas</th>
                <th className="hidden md:table-cell px-3 py-2.5 text-left">Cargo GOB-PI</th>
                <th className="px-3 py-2.5" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.map((m) => (
                <tr key={m.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-3 py-2.5 font-mono text-gray-500 truncate">{m.id}</td>
                  <td className="px-3 py-2.5 font-medium text-primary truncate" title={m.name}>{m.name}</td>
                  <td className="px-3 py-2.5 overflow-hidden">
                    <span className={`inline-block max-w-full truncate align-bottom px-2 py-0.5 rounded-full text-xs font-semibold ${DEGREE_BADGE[m.degree] ?? "bg-gray-100 text-gray-600"}`}>
                      {m.degree}
                    </span>
                  </td>
                  <td className="hidden md:table-cell px-3 py-2.5">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${m.status === "active" ? "bg-green-50 text-green-700" : "bg-red-50 text-red-600"}`}>
                      {m.status === "active" ? "Ativo" : "Inativo"}
                    </span>
                  </td>
                  <td className="hidden md:table-cell px-3 py-2.5 text-gray-500 truncate" title={m.email ?? ""}>{m.email ?? "—"}</td>
                  <td className="hidden md:table-cell px-3 py-2.5 text-gray-500 whitespace-nowrap">{m.telephone_number ?? "—"}</td>
                  <td className="hidden md:table-cell px-3 py-2.5">
                    {m.lodges?.length > 0 ? (
                      <div className="flex flex-col gap-0.5">
                        {m.lodges.map((l) => (
                          <span key={l.id} className="text-gray-600 truncate" title={l.name}>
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
                  <td className="hidden md:table-cell px-3 py-2.5 text-gray-600 truncate" title={m.gob_position ?? ""}>
                    {m.gob_position ?? <span className="text-gray-400">—</span>}
                  </td>
                  <td className="px-3 py-2.5">
                    <Link
                      href={`/portal/macons/${m.id}`}
                      prefetch={false}
                      className="inline-flex items-center gap-1 text-xs text-gold hover:text-gold-dark font-semibold transition-colors whitespace-nowrap"
                    >
                      <Pencil size={12} /> <span className="hidden md:inline">Editar</span>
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
