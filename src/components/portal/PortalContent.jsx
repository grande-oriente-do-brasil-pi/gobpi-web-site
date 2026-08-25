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
  Users,
  UserPlus,
  UserCog,
  Building2,
  PlusCircle,
  Upload,
  CalendarDays,
  Megaphone,
  KeyRound,
  Settings2,
} from "lucide-react";
import NewsForm from "./NewsForm";
import BoletinUpload from "./BoletinUpload";
import { formatBytes } from "@/lib/formatBytes";
import { DEGREE_OPTIONS, getDegreeRank } from "@/lib/degrees";

export default function PortalContent({
  memberLodges,
  hasGobPosition,
  memberDegree,
  boletins,
  erroBoletins,
}) {
  const router = useRouter();
  const [active, setActive] = useState(null);
  const [collapsedSections, setCollapsedSections] = useState(
    () =>
      new Set([
        "Publicações",
        "Boletins",
        "Documentos Administrativos",
        "Direcionamentos Ritualísticos",
        ...DEGREE_OPTIONS.map((degree) => degree.name),
        "Maçons",
        "Lojas",
        "Agenda",
        "Avisos",
        "Palavra Semestral",
      ]),
  );
  const memberRank = getDegreeRank(memberDegree);
  const visibleDegrees = DEGREE_OPTIONS.filter((d) => d.rank <= memberRank);
  const contentRef = useRef(null);

  useEffect(() => {
    if (!active) return;
    if (typeof window === "undefined" || window.innerWidth >= 1024) return;
    contentRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [active]);

  function toggleSection(label) {
    setCollapsedSections((prev) => {
      const next = new Set(prev);
      if (next.has(label)) next.delete(label);
      else next.add(label);
      return next;
    });
  }

  // Árvore de 3 camadas: seção > grupo > ação. Grupos sem filhos são ações
  // clicáveis diretas (ex.: Minha Conta).
  const navTree = [
    (memberLodges.length > 0 || hasGobPosition) && {
      label: "Conteúdo",
      children: [
        {
          label: "Publicações",
          children: [
            { key: "nova-noticia", label: "Nova Notícia", icon: PenLine },
            ...(hasGobPosition
              ? [
                  {
                    key: "revisar",
                    label: "Revisar Publicações",
                    icon: ClipboardCheck,
                    href: "/portal/revisao",
                  },
                ]
              : []),
          ],
        },
      ],
    },
    {
      label: "Documentos",
      children: [
        {
          label: "Boletins",
          children: [
            { key: "boletins", label: "Listar Boletins", icon: FileText },
            ...(hasGobPosition
              ? [
                  {
                    key: "upload-boletim",
                    label: "Upload de Boletim",
                    icon: Upload,
                  },
                ]
              : []),
          ],
        },
        {
          label: "Documentos Administrativos",
          children: [
            {
              key: "listar-documentos-adm",
              label: "Listar Documentos",
              icon: FileText,
              href: "/portal/documentos-adm",
            },
            ...(hasGobPosition
              ? [
                  {
                    key: "gestao-documentos-adm",
                    label: "Gestão de Documentos",
                    icon: Settings2,
                    href: "/portal/documentos-adm/gestao",
                  },
                ]
              : []),
          ],
        },
        ...(visibleDegrees.length > 0
          ? [
              {
                label: "Direcionamentos Ritualísticos",
                children: visibleDegrees.map((degree) => ({
                  label: degree.name,
                  children: [
                    {
                      key: `listar-grau-${degree.slug}`,
                      label: "Listar Documentos",
                      icon: FileText,
                      href: `/portal/ritualistica/${degree.slug}`,
                    },
                    // visibleDegrees já é rank <= memberRank, então aqui só
                    // falta checar gobPosition (gestão é hierárquica).
                    ...(hasGobPosition
                      ? [
                          {
                            key: `gestao-grau-${degree.slug}`,
                            label: "Gestão de Documentos",
                            icon: Settings2,
                            href: `/portal/ritualistica/${degree.slug}/gestao`,
                          },
                        ]
                      : []),
                  ],
                })),
              },
            ]
          : []),
      ],
    },
    {
      label: "Conta",
      children: [
        {
          key: "minha-conta",
          label: "Minha Conta",
          icon: UserCog,
          href: "/portal/minha-conta",
        },
      ],
    },
    hasGobPosition && {
      label: "Gestão",
      children: [
        {
          label: "Maçons",
          children: [
            {
              key: "listar-maçons",
              label: "Listar Maçons",
              icon: Users,
              href: "/portal/macons",
            },
            {
              key: "novo-maçom",
              label: "Novo Maçom",
              icon: UserPlus,
              href: "/portal/macons/novo",
            },
          ],
        },
        {
          label: "Lojas",
          children: [
            {
              key: "listar-lojas",
              label: "Listar Lojas",
              icon: Building2,
              href: "/portal/lojas",
            },
            {
              key: "nova-loja",
              label: "Nova Loja",
              icon: PlusCircle,
              href: "/portal/lojas/novo",
            },
          ],
        },
        {
          label: "Agenda",
          children: [
            {
              key: "agenda",
              label: "Ver Agenda",
              icon: CalendarDays,
              href: "/portal/agenda",
            },
            {
              key: "novo-evento",
              label: "Novo Evento",
              icon: PlusCircle,
              href: "/portal/agenda/novo",
            },
          ],
        },
        {
          label: "Avisos",
          children: [
            {
              key: "listar-avisos",
              label: "Ver Avisos",
              icon: Megaphone,
              href: "/portal/avisos",
            },
            {
              key: "novo-aviso",
              label: "Novo Aviso",
              icon: PlusCircle,
              href: "/portal/avisos/novo",
            },
          ],
        },
        {
          label: "Palavra Semestral",
          children: [
            {
              key: "listar-palavra-semestral",
              label: "Ver Palavras",
              icon: KeyRound,
              href: "/portal/palavra-semestral",
            },
            {
              key: "nova-palavra-semestral",
              label: "Nova Palavra",
              icon: PlusCircle,
              href: "/portal/palavra-semestral/nova",
            },
          ],
        },
      ],
    },
  ].filter(Boolean);

  function handleClick(node) {
    if (node.href) {
      router.push(node.href);
      return;
    }
    setActive((prev) => (prev === node.key ? null : node.key));
  }

  function renderNode(node, depth) {
    const hasChildren = Array.isArray(node.children) && node.children.length > 0;
    const indent = depth * 14 + 8;

    if (!hasChildren) {
      const Icon = node.icon;
      return (
        <li key={node.key}>
          <button
            type="button"
            onClick={() => handleClick(node)}
            style={{ paddingLeft: indent }}
            className={`w-full flex items-center gap-2 pr-3 py-2 rounded-lg text-sm transition-colors text-left ${
              active === node.key
                ? "bg-gold/10 text-gold font-semibold"
                : "text-gray-600 hover:bg-gray-50 hover:text-primary"
            }`}
          >
            {Icon && <Icon size={14} className="flex-shrink-0" />}
            {node.label}
          </button>
        </li>
      );
    }

    const isCollapsed = collapsedSections.has(node.label);
    const isTopLevel = depth === 0;

    return (
      <li key={node.label}>
        <button
          type="button"
          onClick={() => toggleSection(node.label)}
          style={{ paddingLeft: indent }}
          className="w-full flex items-center gap-1.5 pr-2 py-2 text-left"
          aria-expanded={!isCollapsed}
        >
          <ChevronRight
            size={isTopLevel ? 13 : 11}
            className={`flex-shrink-0 transition-transform ${
              isTopLevel ? "text-gold" : "text-gray-300"
            } ${isCollapsed ? "" : "rotate-90"}`}
          />
          <span
            className={
              isTopLevel
                ? "text-gold text-[11px] font-bold uppercase tracking-[0.2em]"
                : "text-xs font-semibold text-gray-400 uppercase tracking-wide"
            }
          >
            {node.label}
          </span>
        </button>
        {!isCollapsed && (
          <ul className="space-y-0.5">
            {node.children.map((child) => renderNode(child, depth + 1))}
          </ul>
        )}
      </li>
    );
  }

  return (
    <div className="lg:flex lg:gap-8 lg:items-start">
      <nav className="mb-8 lg:mb-0 lg:w-56 lg:flex-shrink-0 lg:sticky lg:top-24 rounded-xl border border-gray-100 bg-white shadow-sm lg:border-0 lg:shadow-none lg:bg-transparent p-2 lg:p-0">
        <ul className="space-y-1">
          {navTree.map((node) => renderNode(node, 0))}
        </ul>
      </nav>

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
