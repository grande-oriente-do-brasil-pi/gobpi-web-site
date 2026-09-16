"use client";

import { useState, useMemo } from "react";
import {
  Search,
  Tag,
  MapPin,
  Phone,
  X,
  SlidersHorizontal,
  ChevronDown,
} from "lucide-react";
import { normalize } from "@/lib/normalize";

export default function ConveniosFilter({ categorias }) {
  const [query, setQuery] = useState("");
  const [categoriaSelecionada, setCategoriaSelecionada] = useState(null);
  const [sidebarAberta, setSidebarAberta] = useState(false);

  const resultado = useMemo(() => {
    const q = normalize(query.trim());

    return categorias
      .filter((cat) =>
        categoriaSelecionada ? cat.titulo === categoriaSelecionada : true,
      )
      .map((cat) => ({
        ...cat,
        convenios: cat.convenios.filter((c) => {
          if (!q) return true;
          return (
            normalize(c.nome).includes(q) ||
            normalize(c.desconto).includes(q) ||
            c.enderecos?.some((e) => normalize(formatAddress(e)).includes(q))
          );
        }),
      }))
      .filter((cat) => cat.convenios.length > 0);
  }, [query, categoriaSelecionada, categorias]);

  const totalResultados = resultado.reduce(
    (acc, cat) => acc + cat.convenios.length,
    0,
  );
  const totalGeral = categorias.reduce(
    (acc, cat) => acc + cat.convenios.length,
    0,
  );

  return (
    <div className="flex gap-8 items-start">
      {/* Sidebar desktop */}
      <aside className="hidden lg:block w-56 flex-shrink-0 sticky top-24">
        <p className="text-xs font-semibold text-gold uppercase tracking-widest mb-3">
          Categoria
        </p>
        <ul className="space-y-1">
          <li>
            <button
              onClick={() => setCategoriaSelecionada(null)}
              className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                !categoriaSelecionada
                  ? "bg-primary text-white font-semibold"
                  : "text-gray-600 hover:bg-gray-100"
              }`}
            >
              Todos ({totalGeral})
            </button>
          </li>
          {categorias.map((cat) => (
            <li key={cat.titulo}>
              <button
                onClick={() =>
                  setCategoriaSelecionada(
                    cat.titulo === categoriaSelecionada ? null : cat.titulo,
                  )
                }
                className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                  categoriaSelecionada === cat.titulo
                    ? "bg-primary text-white font-semibold"
                    : "text-gray-600 hover:bg-gray-100"
                }`}
              >
                {cat.titulo} ({cat.convenios.length})
              </button>
            </li>
          ))}
        </ul>
      </aside>

      {/* Conteúdo principal */}
      <div className="flex-1 min-w-0">
        {/* Barra de busca + botão filtro mobile */}
        <div className="flex gap-3 mb-6">
          <div className="relative flex-1">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar por nome, desconto ou endereço..."
              className="w-full border border-gray-300 rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-gold focus:border-transparent transition shadow-sm"
            />
            {query && (
              <button
                onClick={() => setQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                <X size={14} />
              </button>
            )}
          </div>

          {/* Botão filtro mobile */}
          <button
            onClick={() => setSidebarAberta(true)}
            className="lg:hidden flex items-center gap-2 px-4 py-2.5 border border-gray-300 rounded-xl text-sm text-gray-600 hover:border-gold transition-colors"
          >
            <SlidersHorizontal size={15} />
            {categoriaSelecionada ? (
              <span className="text-gold font-semibold">Filtrado</span>
            ) : (
              "Filtrar"
            )}
          </button>
        </div>

        {/* Contagem */}
        <p className="text-xs text-gray-400 mb-8">
          {totalResultados === totalGeral
            ? `${totalGeral} convênios disponíveis`
            : `${totalResultados} de ${totalGeral} convênios`}
          {categoriaSelecionada && (
            <>
              {" "}
              em{" "}
              <button
                onClick={() => setCategoriaSelecionada(null)}
                className="text-gold hover:underline inline-flex items-center gap-1"
              >
                {categoriaSelecionada} <X size={10} />
              </button>
            </>
          )}
        </p>

        {/* Resultados */}
        {resultado.length === 0 ? (
          <div className="text-center py-20 text-gray-400">
            <Search size={40} className="mx-auto mb-3 opacity-30" />
            <p>
              Nenhum convênio encontrado para{" "}
              <strong>&quot;{query}&quot;</strong>
            </p>
          </div>
        ) : (
          <div className="space-y-12">
            {resultado.map((cat) => (
              <div key={cat.titulo}>
                <h2 className="font-serif font-bold text-primary text-xl mb-1">
                  {cat.titulo}
                </h2>
                <div className="section-divider mb-5" />
                <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
                  {cat.convenios.map((c) => (
                    <ConvenioCard key={c.nome} c={c} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Drawer mobile */}
      {sidebarAberta && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => setSidebarAberta(false)}
          />
          <aside className="relative bg-white w-72 h-full overflow-y-auto p-6 shadow-xl ml-auto">
            <div className="flex items-center justify-between mb-6">
              <p className="font-semibold text-primary">Filtrar por categoria</p>
              <button onClick={() => setSidebarAberta(false)}>
                <X size={18} className="text-gray-500" />
              </button>
            </div>
            <ul className="space-y-1">
              <li>
                <button
                  onClick={() => {
                    setCategoriaSelecionada(null);
                    setSidebarAberta(false);
                  }}
                  className={`w-full text-left px-3 py-2.5 rounded-lg text-sm transition-colors ${
                    !categoriaSelecionada
                      ? "bg-primary text-white font-semibold"
                      : "text-gray-600 hover:bg-gray-100"
                  }`}
                >
                  Todos ({totalGeral})
                </button>
              </li>
              {categorias.map((cat) => (
                <li key={cat.titulo}>
                  <button
                    onClick={() => {
                      setCategoriaSelecionada(
                        cat.titulo === categoriaSelecionada ? null : cat.titulo,
                      );
                      setSidebarAberta(false);
                    }}
                    className={`w-full text-left px-3 py-2.5 rounded-lg text-sm transition-colors ${
                      categoriaSelecionada === cat.titulo
                        ? "bg-primary text-white font-semibold"
                        : "text-gray-600 hover:bg-gray-100"
                    }`}
                  >
                    {cat.titulo} ({cat.convenios.length})
                  </button>
                </li>
              ))}
            </ul>
          </aside>
        </div>
      )}
    </div>
  );
}

function formatAddress(e) {
  return e.city ? `${e.address}, ${e.city}` : e.address;
}

function ConvenioCard({ c }) {
  const [expanded, setExpanded] = useState(false);
  const enderecos = c.enderecos ?? [];
  const principal = enderecos.find((e) => e.is_primary) ?? enderecos[0];
  const outros = enderecos.filter((e) => e !== principal);

  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow flex flex-col overflow-hidden">
      <div className="bg-primary px-5 py-4">
        <h3 className="text-white font-serif font-semibold text-sm leading-tight">
          {c.nome}
        </h3>
      </div>
      <div className="px-5 py-4 flex flex-col gap-3 flex-1">
        <div className="flex items-start gap-2">
          <Tag size={13} className="text-gold flex-shrink-0 mt-0.5" />
          <p className="text-sm text-gray-700 leading-snug">{c.desconto}</p>
        </div>

        {principal && (
          <div className="flex items-start gap-2">
            <MapPin size={13} className="text-gold flex-shrink-0 mt-0.5" />
            <p className="text-xs text-gray-500 leading-snug">
              {principal.label && (
                <span className="font-semibold">{principal.label}: </span>
              )}
              {formatAddress(principal)}
            </p>
          </div>
        )}

        {outros.length > 0 && (
          <div>
            <button
              onClick={() => setExpanded((v) => !v)}
              className="flex items-center gap-1 text-xs text-gold hover:underline"
            >
              <ChevronDown
                size={12}
                className={`transition-transform ${expanded ? "rotate-180" : ""}`}
              />
              {expanded
                ? "Ocultar endereços"
                : `Ver mais ${outros.length} ${outros.length === 1 ? "endereço" : "endereços"}`}
            </button>
            {expanded && (
              <ul className="mt-2 space-y-1.5">
                {outros.map((e, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <MapPin size={13} className="text-gold flex-shrink-0 mt-0.5" />
                    <p className="text-xs text-gray-500 leading-snug">
                      {e.label && <span className="font-semibold">{e.label}: </span>}
                      {formatAddress(e)}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {c.fone && (
          <div className="flex items-center gap-2 mt-auto pt-3 border-t border-gray-100">
            <Phone size={11} className="text-gold flex-shrink-0" />
            <p className="text-xs text-gray-400">{c.fone}</p>
          </div>
        )}
      </div>
    </div>
  );
}
