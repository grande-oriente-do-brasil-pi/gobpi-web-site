"use client";

import { useState } from "react";
import Link from "next/link";
import { Search, Pencil } from "lucide-react";
import { normalize } from "@/lib/normalize";
import {
  CONVENIO_CATEGORIES_ALPHABETICAL,
  categoryLabel,
} from "@/lib/convenioCategories";

export default function ConveniosAdminFilter({ convenios }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");

  const q = normalize(query.trim());
  const filtered = convenios.filter((c) => {
    if (category && c.category !== category) return false;
    if (!q) return true;
    return normalize(c.name).includes(q) || normalize(c.discount).includes(q);
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search
            size={15}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar por nome ou desconto..."
            className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm text-primary focus:outline-none focus:ring-2 focus:ring-gold/30 focus:border-gold transition-colors bg-white"
          />
        </div>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-primary focus:outline-none focus:ring-2 focus:ring-gold/30 focus:border-gold transition-colors bg-white"
        >
          <option value="">Todas as categorias</option>
          {CONVENIO_CATEGORIES_ALPHABETICAL.map((c) => (
            <option key={c.value} value={c.value}>
              {c.label}
            </option>
          ))}
        </select>
      </div>

      {filtered.length === 0 ? (
        <p className="text-center py-10 text-sm text-gray-400">
          Nenhum resultado encontrado.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-gray-100 shadow-sm">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500 border-b border-gray-100">
              <tr>
                <th className="px-5 py-3 text-left">Nome</th>
                <th className="px-5 py-3 text-left">Categoria</th>
                <th className="px-5 py-3 text-left">Desconto</th>
                <th className="px-5 py-3 text-left">Status</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.map((c) => (
                <tr key={c.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-5 py-3 font-medium text-primary">
                    {c.name}
                  </td>
                  <td className="px-5 py-3 text-gray-600">
                    {categoryLabel(c.category)}
                  </td>
                  <td className="px-5 py-3 text-gray-500 max-w-xs truncate">
                    {c.discount}
                  </td>
                  <td className="px-5 py-3">
                    <span
                      className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                        c.is_active
                          ? "bg-green-50 text-green-700"
                          : "bg-red-50 text-red-600"
                      }`}
                    >
                      {c.is_active ? "Ativo" : "Inativo"}
                    </span>
                  </td>
                  <td className="px-5 py-3">
                    <Link
                      href={`/portal/convenios/${c.id}`}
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
