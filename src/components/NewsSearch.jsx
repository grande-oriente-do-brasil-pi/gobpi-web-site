"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState, useTransition } from "react";
import { Search, X } from "lucide-react";

export default function NewsSearch({ initialQuery = "" }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [query, setQuery] = useState(initialQuery);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(e) {
    e.preventDefault();
    const params = new URLSearchParams(searchParams);
    if (query.trim()) {
      params.set("q", query.trim());
    } else {
      params.delete("q");
    }
    params.delete("pagina");
    startTransition(() => router.push(`/noticias?${params.toString()}`));
  }

  function handleClear() {
    setQuery("");
    const params = new URLSearchParams(searchParams);
    params.delete("q");
    params.delete("pagina");
    startTransition(() => router.push(`/noticias?${params.toString()}`));
  }

  return (
    <form onSubmit={handleSubmit} className="relative max-w-xl mx-auto mb-8">
      <Search
        size={16}
        className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
      />
      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Buscar notícias..."
        className="w-full border border-gray-300 rounded-xl pl-11 pr-20 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-gold focus:border-transparent transition shadow-sm"
      />
      <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
        {query && (
          <button
            type="button"
            onClick={handleClear}
            className="p-1 text-gray-400 hover:text-gray-600"
          >
            <X size={14} />
          </button>
        )}
        <button
          type="submit"
          disabled={isPending}
          className="bg-primary text-white text-xs font-semibold px-3 py-1.5 rounded-lg hover:bg-primary-light transition-colors disabled:opacity-50"
        >
          Buscar
        </button>
      </div>
    </form>
  );
}
