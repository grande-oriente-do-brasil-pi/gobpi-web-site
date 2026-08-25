"use client";

import { useState } from "react";
import { Search, FileText, Download, Calendar, Tag } from "lucide-react";
import { normalize } from "@/lib/normalize";
import { formatBytes } from "@/lib/formatBytes";

export default function DocumentSearchList({
  documents,
  riteOptions,
  emptyMessage = "Nenhum documento disponível.",
}) {
  const [query, setQuery] = useState("");
  const [rite, setRite] = useState("");
  const q = normalize(query.trim());

  const filtered = documents.filter((doc) => {
    if (rite && doc.rite !== rite) return false;
    return !q || normalize(doc.nome).includes(q);
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-md">
          <Search
            size={15}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar por nome do arquivo..."
            className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm text-primary focus:outline-none focus:ring-2 focus:ring-gold/30 focus:border-gold transition-colors bg-white"
          />
        </div>

        {riteOptions && (
          <select
            value={rite}
            onChange={(e) => setRite(e.target.value)}
            className="border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-primary focus:outline-none focus:ring-2 focus:ring-gold/30 focus:border-gold transition-colors bg-white sm:w-56"
          >
            <option value="">Todos...</option>
            {riteOptions.map((r) => (
              <option key={r.slug} value={r.name}>
                {r.name}
              </option>
            ))}
          </select>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <FileText size={40} className="mx-auto mb-3 opacity-30" />
          <p>
            {documents.length === 0
              ? emptyMessage
              : "Nenhum resultado encontrado."}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((doc) => (
            <a
              key={doc.key}
              href={doc.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-4 bg-white border border-gray-100 rounded-xl px-5 py-4 shadow-sm hover:shadow-md hover:border-gold transition-all group"
            >
              <div className="w-10 h-10 bg-primary/5 rounded-lg flex items-center justify-center flex-shrink-0 group-hover:bg-gold/10 transition-colors">
                <FileText size={18} className="text-gold" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-primary text-sm leading-snug group-hover:text-gold transition-colors truncate">
                  {doc.nome}
                </p>
                <div className="flex items-center gap-3 mt-1 flex-wrap">
                  {doc.rite && (
                    <span className="flex items-center gap-1 text-xs text-gold font-semibold uppercase tracking-wide">
                      <Tag size={10} />
                      {doc.rite}
                    </span>
                  )}
                  {doc.data && (
                    <span className="flex items-center gap-1 text-xs text-gray-400">
                      <Calendar size={10} />
                      {new Date(doc.data).toLocaleDateString("pt-BR", {
                        day: "2-digit",
                        month: "long",
                        year: "numeric",
                      })}
                    </span>
                  )}
                  <span className="text-xs text-gray-300">
                    {formatBytes(doc.tamanho)}
                  </span>
                </div>
              </div>
              <Download
                size={16}
                className="text-gray-300 group-hover:text-gold transition-colors flex-shrink-0"
              />
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
