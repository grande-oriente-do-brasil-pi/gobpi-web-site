"use client";

import { useEffect, useRef, useState } from "react";
import { normalize } from "@/lib/normalize";

export default function LodgeCombobox({
  lodges,
  value,
  onChange,
  multiple = false,
  allLabel = "Todas as lojas",
  placeholder = "Buscar loja...",
}) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const q = normalize(query.trim());
  const filtered = lodges
    .filter((l) => !q || normalize(l.name).includes(q))
    .sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));

  const selectedIds = multiple ? value : value ? [value] : [];
  const selectedLodges = lodges.filter((l) => selectedIds.includes(l.id));

  function toggle(lodgeId) {
    if (multiple) {
      const next = selectedIds.includes(lodgeId)
        ? selectedIds.filter((id) => id !== lodgeId)
        : [...selectedIds, lodgeId];
      onChange(next);
    } else {
      onChange(lodgeId);
      setQuery("");
      setOpen(false);
    }
  }

  const displayValue = open ? query : !multiple && selectedLodges[0] ? selectedLodges[0].name : "";

  return (
    <div ref={containerRef} className="relative">
      <div className="relative">
        <input
          type="text"
          value={displayValue}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => {
            setOpen(true);
            setQuery("");
          }}
          placeholder={multiple ? placeholder : allLabel}
          className="w-full border border-gray-200 rounded-xl pl-4 pr-9 py-2.5 text-sm text-primary bg-white focus:outline-none focus:ring-2 focus:ring-gold/30 focus:border-gold transition-colors"
        />
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#9ca3af"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
        >
          <circle cx="11" cy="11" r="7" />
          <path d="m21 21-4.35-4.35" />
        </svg>
      </div>

      {open && (
        <div className="absolute z-10 mt-1.5 w-full max-h-64 overflow-auto rounded-xl border border-gray-100 bg-white shadow-lg py-1.5">
          {!multiple && (
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                onChange("");
                setQuery("");
                setOpen(false);
              }}
              className={`w-full text-left px-4 py-2 text-sm hover:bg-gray-50 ${!value ? "text-primary font-semibold" : "text-gray-600"}`}
            >
              {allLabel}
            </button>
          )}
          {filtered.length === 0 ? (
            <p className="px-4 py-3 text-sm text-gray-400">Nenhuma loja encontrada.</p>
          ) : (
            filtered.map((l) => {
              const checked = selectedIds.includes(l.id);
              return (
                <button
                  key={l.id}
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => toggle(l.id)}
                  className={`w-full flex items-center gap-2.5 text-left px-4 py-2 text-sm hover:bg-gray-50 ${checked ? "text-primary font-semibold" : "text-gray-600"}`}
                >
                  {multiple && (
                    <span
                      className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 ${checked ? "bg-gold border-gold" : "border-gray-300"}`}
                    >
                      {checked && (
                        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M20 6 9 17l-5-5" />
                        </svg>
                      )}
                    </span>
                  )}
                  <span className="truncate">{l.name}</span>
                </button>
              );
            })
          )}
        </div>
      )}

      {multiple && selectedLodges.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mt-2.5">
          {selectedLodges.map((l) => (
            <span
              key={l.id}
              className="inline-flex items-center gap-1.5 pl-2.5 pr-1.5 py-1 rounded-full bg-gray-50 border border-gray-200 text-xs text-primary font-medium"
            >
              {l.name}
              <button type="button" onClick={() => toggle(l.id)} className="text-gray-400 hover:text-red-600 transition-colors">
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
