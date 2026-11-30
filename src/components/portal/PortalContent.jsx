"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  PenLine,
  ClipboardCheck,
  FileText,
  ChevronRight,
  Users,
  UserPlus,
  UserCog,
  BarChart3,
  Building2,
  PlusCircle,
  CalendarDays,
  Megaphone,
  KeyRound,
  Settings2,
  Handshake,
  ClipboardList,
} from "lucide-react";
import NewsForm from "./NewsForm";
import { DEGREE_OPTIONS, getDegreeRank } from "@/lib/degrees";
import { BOLETIM_CATEGORIES } from "@/lib/boletimCategories";

export default function PortalContent({
  memberLodges,
  hasGobPosition,
  isCommunicationSecretary,
  memberDegree,
}) {
  const router = useRouter();
  const [active, setActive] = useState(null);
  const [collapsedSections, setCollapsedSections] = useState(
    () =>
      new Set([
        "Publicações",
        "Boletins",
        ...BOLETIM_CATEGORIES.map((cat) => cat.name),
        "Documentos Administrativos",
        "Direcionamentos Ritualísticos",
        ...DEGREE_OPTIONS.map((degree) => degree.name),
        "Maçons",
        "Lojas",
        "Agenda",
        "Avisos",
        "Palavra Semestral",
        "Convênios",
        "Pesquisas",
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
          children: BOLETIM_CATEGORIES.map((cat) => ({
            label: cat.name,
            children: [
              {
                key: `listar-boletins-${cat.slug}`,
                label: "Listar Boletins",
                icon: FileText,
                href: `/portal/boletins/${cat.slug}`,
              },
              ...(hasGobPosition
                ? [
                    {
                      key: `gestao-boletins-${cat.slug}`,
                      label: "Gestão de Boletins",
                      icon: Settings2,
                      href: `/portal/boletins/${cat.slug}/gestao`,
                    },
                  ]
                : []),
            ],
          })),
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
            {
              key: "analises-maçons",
              label: "Análises",
              icon: BarChart3,
              href: "/portal/macons/analises",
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
        {
          label: "Convênios",
          children: [
            {
              key: "listar-convenios",
              label: "Ver Convênios",
              icon: Handshake,
              href: "/portal/convenios",
            },
            {
              key: "novo-convenio",
              label: "Novo Convênio",
              icon: PlusCircle,
              href: "/portal/convenios/novo",
            },
          ],
        },
        ...(isCommunicationSecretary
          ? [
              {
                label: "Pesquisas",
                children: [
                  {
                    key: "resultados-pesquisas",
                    label: "Resultados",
                    icon: ClipboardList,
                    href: "/portal/pesquisas",
                  },
                ],
              },
            ]
          : []),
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
            isCommunicationSecretary={isCommunicationSecretary}
            initialOpen
          />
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
