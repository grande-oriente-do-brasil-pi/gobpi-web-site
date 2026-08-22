"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  PenLine,
  ClipboardCheck,
  FileText,
  Download,
  Calendar,
  ChevronRight,
  ChevronDown,
  Users,
  UserPlus,
  UserCog,
  Building2,
  PlusCircle,
  Upload,
  CalendarDays,
  Megaphone,
  KeyRound,
} from "lucide-react";
import NewsForm from "./NewsForm";
import BoletinUpload from "./BoletinUpload";
import { formatBytes } from "@/lib/formatBytes";

export default function PortalContent({
  memberLodges,
  hasGobPosition,
  boletins,
  erroBoletins,
}) {
  const router = useRouter();
  const [active, setActive] = useState(null);
  const [collapsedSections, setCollapsedSections] = useState(new Set());
  const contentRef = useRef(null);

  useEffect(() => {
    if (!active) return;
    if (typeof window === "undefined" || window.innerWidth >= 1024) return;
    contentRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [active]);

  function toggleSection(section) {
    setCollapsedSections((prev) => {
      const next = new Set(prev);
      if (next.has(section)) next.delete(section);
      else next.add(section);
      return next;
    });
  }

  const navItems = [
    {
      section: memberLodges.length > 0 || hasGobPosition ? "Conteúdo" : null,
      items: [
        ...(memberLodges.length > 0 || hasGobPosition
          ? [
              {
                label: "Publicações",
                isGroup: true,
                children: [
                  { key: "nova-noticia", label: "Nova Notícia", icon: PenLine },
                  ...(hasGobPosition
                    ? [
                        {
                          key: "revisar",
                          label: "Revisar Publicações",
                          icon: ClipboardCheck,
                        },
                      ]
                    : []),
                ],
              },
            ]
          : []),
      ],
    },
    {
      section: "Documentos",
      items: [
        { key: "boletins", label: "Boletins", icon: FileText },
        ...(hasGobPosition
          ? [{ key: "upload-boletim", label: "Upload de Boletim", icon: Upload }]
          : []),
      ],
    },
    {
      section: "Conta",
      items: [{ key: "minha-conta", label: "Minha Conta", icon: UserCog }],
    },
    ...(hasGobPosition
      ? [
          {
            section: "Gestão",
            items: [
              {
                label: "Maçons",
                isGroup: true,
                children: [
                  {
                    key: "listar-maçons",
                    label: "Listar Maçons",
                    icon: Users,
                  },
                  { key: "novo-maçom", label: "Novo Maçom", icon: UserPlus },
                ],
              },
              {
                label: "Lojas",
                isGroup: true,
                children: [
                  {
                    key: "listar-lojas",
                    label: "Listar Lojas",
                    icon: Building2,
                  },
                  { key: "nova-loja", label: "Nova Loja", icon: PlusCircle },
                ],
              },
              {
                label: "Agenda",
                isGroup: true,
                children: [
                  {
                    key: "agenda",
                    label: "Ver Agenda",
                    icon: CalendarDays,
                  },
                  {
                    key: "novo-evento",
                    label: "Novo Evento",
                    icon: PlusCircle,
                  },
                ],
              },
              {
                label: "Avisos",
                isGroup: true,
                children: [
                  {
                    key: "listar-avisos",
                    label: "Ver Avisos",
                    icon: Megaphone,
                  },
                  {
                    key: "novo-aviso",
                    label: "Novo Aviso",
                    icon: PlusCircle,
                  },
                ],
              },
              {
                label: "Palavra Semestral",
                isGroup: true,
                children: [
                  {
                    key: "listar-palavra-semestral",
                    label: "Ver Palavras",
                    icon: KeyRound,
                  },
                  {
                    key: "nova-palavra-semestral",
                    label: "Nova Palavra",
                    icon: PlusCircle,
                  },
                ],
              },
            ],
          },
        ]
      : []),
  ];

  function handleClick(key) {
    if (key === "revisar") {
      router.push("/portal/revisao");
      return;
    }
    if (key === "listar-maçons") {
      router.push("/portal/macons");
      return;
    }
    if (key === "novo-maçom") {
      router.push("/portal/macons/novo");
      return;
    }
    if (key === "listar-lojas") {
      router.push("/portal/lojas");
      return;
    }
    if (key === "nova-loja") {
      router.push("/portal/lojas/novo");
      return;
    }
    if (key === "agenda") {
      router.push("/portal/agenda");
      return;
    }
    if (key === "novo-evento") {
      router.push("/portal/agenda/novo");
      return;
    }
    if (key === "listar-avisos") {
      router.push("/portal/avisos");
      return;
    }
    if (key === "novo-aviso") {
      router.push("/portal/avisos/novo");
      return;
    }
    if (key === "listar-palavra-semestral") {
      router.push("/portal/palavra-semestral");
      return;
    }
    if (key === "nova-palavra-semestral") {
      router.push("/portal/palavra-semestral/nova");
      return;
    }
    if (key === "minha-conta") {
      router.push("/portal/minha-conta");
      return;
    }
    setActive((prev) => (prev === key ? null : key));
  }

  const sectionsWithItems = navItems.filter(({ items }) => items.length > 0);

  return (
    <div className="lg:flex lg:gap-8 lg:items-start">
      {/* Mobile: menu em acordeão com atalhos em grade */}
      <nav className="lg:hidden mb-8 space-y-3">
        {sectionsWithItems.map(({ section, items }) => {
          const isCollapsed = collapsedSections.has(section);
          return (
            <div
              key={section}
              className="rounded-xl border border-gray-100 bg-white overflow-hidden shadow-sm"
            >
              <button
                type="button"
                onClick={() => toggleSection(section)}
                className="w-full flex items-center justify-between px-4 py-3 text-left"
                aria-expanded={!isCollapsed}
              >
                <span className="text-gold text-[11px] font-bold uppercase tracking-[0.2em]">
                  {section}
                </span>
                <ChevronDown
                  size={16}
                  className={`text-gray-400 transition-transform ${
                    isCollapsed ? "" : "rotate-180"
                  }`}
                />
              </button>
              {!isCollapsed && (
                <div className="grid grid-cols-2 gap-2 px-4 pb-4">
                  {items.map((item) =>
                    item.isGroup ? (
                      <div key={item.label} className="contents">
                        <p className="col-span-2 text-xs font-semibold text-gray-400 uppercase tracking-wide px-1 pt-1 first:pt-0">
                          {item.label}
                        </p>
                        {item.children.map(({ key, label, icon: Icon }) => (
                          <button
                            key={key}
                            type="button"
                            onClick={() => handleClick(key)}
                            className={`flex flex-col items-center justify-center gap-1.5 rounded-xl border px-3 py-4 text-center transition-colors ${
                              active === key
                                ? "border-gold bg-gold/10"
                                : "border-gray-100 hover:border-gold/40 hover:bg-gray-50"
                            }`}
                          >
                            <Icon size={18} className="text-gold" />
                            <span className="text-xs font-medium text-gray-700 leading-tight">
                              {label}
                            </span>
                          </button>
                        ))}
                      </div>
                    ) : (
                      <button
                        key={item.key}
                        type="button"
                        onClick={() => handleClick(item.key)}
                        className={`flex flex-col items-center justify-center gap-1.5 rounded-xl border px-3 py-4 text-center transition-colors ${
                          active === item.key
                            ? "border-gold bg-gold/10"
                            : "border-gray-100 hover:border-gold/40 hover:bg-gray-50"
                        }`}
                      >
                        <item.icon size={18} className="text-gold" />
                        <span className="text-xs font-medium text-gray-700 leading-tight">
                          {item.label}
                        </span>
                      </button>
                    ),
                  )}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      {/* Desktop: sidebar */}
      <aside className="hidden lg:block w-52 flex-shrink-0 sticky top-24">
        <nav className="space-y-6">
          {navItems.map(({ section, items }) => (
            <div key={section}>
              <p className="text-gold text-[10px] font-bold uppercase tracking-[0.2em] mb-3 px-2">
                {section}
              </p>
              <ul className="space-y-0.5">
                {items.map((item) =>
                  item.isGroup ? (
                    <li key={item.label}>
                      <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide px-2 py-1.5">
                        {item.label}
                      </p>
                      <ul className="space-y-0.5 pl-2">
                        {item.children.map(({ key, label, icon: Icon }) => (
                          <li key={key}>
                            <button
                              onClick={() => handleClick(key)}
                              className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors text-left ${
                                active === key
                                  ? "bg-gold/10 text-gold font-semibold"
                                  : "text-gray-600 hover:bg-gray-50 hover:text-primary"
                              }`}
                            >
                              <Icon size={14} />
                              {label}
                            </button>
                          </li>
                        ))}
                      </ul>
                    </li>
                  ) : (
                    <li key={item.key}>
                      <button
                        onClick={() => handleClick(item.key)}
                        className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors text-left ${
                          active === item.key
                            ? "bg-gold/10 text-gold font-semibold"
                            : "text-gray-600 hover:bg-gray-50 hover:text-primary"
                        }`}
                      >
                        <item.icon size={14} />
                        {item.label}
                      </button>
                    </li>
                  ),
                )}
              </ul>
            </div>
          ))}
        </nav>
      </aside>

      {/* Content area */}
      <div ref={contentRef} className="flex-1 min-w-0">
        {active === "nova-noticia" && (
          <NewsForm
            key="nova-noticia"
            memberLodges={memberLodges}
            hasGobPosition={hasGobPosition}
            initialOpen
          />
        )}

        {active === "upload-boletim" && <BoletinUpload />}

        {active === "boletins" && (
          <div>
            <h2 className="font-serif font-bold text-primary text-xl mb-6">
              Boletins
            </h2>
            {erroBoletins ? (
              <div className="bg-red-50 border border-red-200 rounded-xl px-6 py-4 text-red-600 text-sm">
                {erroBoletins}
              </div>
            ) : boletins.length === 0 ? (
              <div className="text-center py-16 text-gray-400">
                <FileText size={40} className="mx-auto mb-3 opacity-30" />
                <p>Nenhum boletim publicado ainda.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {boletins.map((b) => (
                  <a
                    key={b.key}
                    href={b.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-4 bg-white border border-gray-100 rounded-xl px-5 py-4 shadow-sm hover:shadow-md hover:border-gold transition-all group"
                  >
                    <div className="w-10 h-10 bg-primary/5 rounded-lg flex items-center justify-center flex-shrink-0 group-hover:bg-gold/10 transition-colors">
                      <FileText size={18} className="text-gold" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-primary text-sm leading-snug group-hover:text-gold transition-colors truncate">
                        {b.nome}
                      </p>
                      <div className="flex items-center gap-3 mt-1">
                        {b.data && (
                          <span className="flex items-center gap-1 text-xs text-gray-400">
                            <Calendar size={10} />
                            {new Date(b.data).toLocaleDateString("pt-BR", {
                              day: "2-digit",
                              month: "long",
                              year: "numeric",
                            })}
                          </span>
                        )}
                        <span className="text-xs text-gray-300">
                          {formatBytes(b.tamanho)}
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
        )}

        {active === null && (
          <div className="text-center py-20 text-gray-300">
            <ChevronRight size={32} className="mx-auto mb-3 opacity-30" />
            <p className="text-sm">Selecione uma opção no menu.</p>
          </div>
        )}
      </div>
    </div>
  );
}
