"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { Search, MapPin, BookOpen, Calendar } from "lucide-react";

function normalize(str) {
  return str
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

export default function LodgeSearch({ lodges }) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = normalize(query.trim());
    if (!q) return lodges;
    return lodges.filter(
      (l) =>
        normalize(l.name).includes(q) ||
        l.id.toString().includes(q) ||
        (l.city && normalize(l.city).includes(q)) ||
        (l.meeting_day && normalize(l.meeting_day).includes(q)),
    );
  }, [query, lodges]);

  return (
    <>
      {/* Search bar */}
      <div className="relative max-w-xl mx-auto mb-10">
        <Search
          size={18}
          className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
        />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar por nome, número, cidade ou dia de reunião..."
          className="w-full border border-gray-300 rounded-xl pl-11 pr-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-gold focus:border-transparent transition shadow-sm"
        />
        {query && (
          <button
            onClick={() => setQuery("")}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 text-lg leading-none"
          >
            ×
          </button>
        )}
      </div>

      {/* Count */}
      <p className="text-sm text-gray-500 mb-6 text-center">
        {filtered.length === lodges.length
          ? `${lodges.length} lojas encontradas`
          : `${filtered.length} de ${lodges.length} lojas`}
      </p>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <Search size={40} className="mx-auto mb-3 opacity-30" />
          <p>
            Nenhuma loja encontrada para <strong>&quot;{query}&quot;</strong>
          </p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((lodge) => (
            <Link
              key={lodge.id}
              href={`/lojas-jurisdicionadas/${lodge.slug}`}
              className="bg-white rounded-xl shadow-sm hover:shadow-md hover:border-gold border border-transparent transition-all duration-200 overflow-hidden group"
            >
              {/* Card header */}
              <div className="bg-primary px-5 py-4 flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gold/20 border border-gold flex items-center justify-center flex-shrink-0">
                  <span className="text-gold font-serif font-bold text-xs">
                    {lodge.id}
                  </span>
                </div>
                <h3 className="text-white font-serif font-semibold text-sm leading-tight group-hover:text-gold transition-colors line-clamp-2">
                  {lodge.name}
                </h3>
              </div>

              {/* Card body */}
              <div className="px-5 py-4 space-y-2">
                <p className="flex items-center gap-2 text-xs text-gray-500">
                  <MapPin size={12} className="text-gold flex-shrink-0" />
                  {lodge?.city ?? "-"} - PI
                </p>
                <p className="flex items-center gap-2 text-xs text-gray-500">
                  <BookOpen size={12} className="text-gold flex-shrink-0" />
                  Rito: {lodge.rite}
                </p>
                {lodge.meeting_day && (
                  <p className="flex items-center gap-2 text-xs text-gray-500">
                    <Calendar size={12} className="text-gold flex-shrink-0" />
                    Reúne às {lodge.meeting_day}
                    {lodge.meeting_frequency
                      ? ` (${lodge.meeting_frequency})`
                      : ""}
                  </p>
                )}
                {lodge.founding_date && (
                  <p className="flex items-center gap-2 text-xs text-gray-500">
                    <Calendar size={12} className="text-gold flex-shrink-0" />
                    Fundada em{" "}
                    {new Date(lodge.founding_date).toLocaleDateString("pt-BR", {
                      day: "2-digit",
                      month: "long",
                      year: "numeric",
                    })}
                  </p>
                )}
                <span
                  className={`inline-block mt-1 text-xs font-semibold px-2 py-0.5 rounded-full ${
                    lodge.status === "active"
                      ? "bg-green-100 text-green-700"
                      : "bg-gray-100 text-gray-500"
                  }`}
                >
                  {lodge.status === "active" ? "Ativa" : "Inativa"}
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </>
  );
}
