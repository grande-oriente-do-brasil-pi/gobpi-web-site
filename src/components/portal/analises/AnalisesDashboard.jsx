"use client";

import { useMemo, useState } from "react";
import DonutChart from "./DonutChart";
import HorizontalBarChart from "./HorizontalBarChart";
import EvolutionLineChart from "./EvolutionLineChart";
import LodgeCombobox from "./LodgeCombobox";
import { CATEGORICAL_COLORS, DEGREE_COLORS } from "./colors";
import {
  DEGREES,
  filterMembers,
  countByDegree,
  countByLodge,
  buildEvolutionSeries,
  minCreatedMonth,
  formatMonthLabel,
} from "@/lib/member-analytics";

const SELECT_CLASS =
  "appearance-none border border-gray-200 rounded-xl pl-4 pr-9 py-2.5 text-sm text-primary bg-white focus:outline-none focus:ring-2 focus:ring-gold/30 focus:border-gold transition-colors";

const STATUS_LABELS = {
  active: "Ativos",
  inactive: "Inativos",
  suspended: "Suspensos",
};

function Select({ className, children, ...props }) {
  return (
    <div className="relative">
      <select {...props} className={className ?? SELECT_CLASS}>
        {children}
      </select>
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
        <path d="M6 9l6 6 6-6" />
      </svg>
    </div>
  );
}

export default function AnalisesDashboard({ members, lodges, history }) {
  const [report, setReport] = useState("grau");

  const [grauLodgeId, setGrauLodgeId] = useState("");
  const [grauStatus, setGrauStatus] = useState("active");

  const [lojaDegree, setLojaDegree] = useState("");
  const [lojaStatus, setLojaStatus] = useState("active");
  const [onlyPrimary, setOnlyPrimary] = useState(false);

  const currentMonth = new Date().toISOString().slice(0, 7);
  const earliestMonth = useMemo(() => minCreatedMonth(history), [history]);
  const [viewMode, setViewMode] = useState("total");
  const [lodgeIds, setLodgeIds] = useState(() =>
    lodges.slice(0, 4).map((l) => l.id),
  );
  const [fromMonth, setFromMonth] = useState(earliestMonth);
  const [toMonth, setToMonth] = useState(currentMonth);

  const grauData = useMemo(() => {
    const filtered = filterMembers(members, {
      lodgeId: grauLodgeId || undefined,
      status: grauStatus || undefined,
    });
    return { counts: countByDegree(filtered), total: filtered.length };
  }, [members, grauLodgeId, grauStatus]);

  const lojaData = useMemo(() => {
    const filtered = filterMembers(members, {
      degree: lojaDegree || undefined,
      status: lojaStatus || undefined,
    });
    return countByLodge(filtered, lodges, { onlyPrimary });
  }, [members, lodges, lojaDegree, lojaStatus, onlyPrimary]);

  const evolucao = useMemo(() => {
    const ids = viewMode === "byLodge" ? lodgeIds : undefined;
    return buildEvolutionSeries(history, lodges, {
      lodgeIds: ids,
      fromMonth,
      toMonth,
    });
  }, [history, lodges, viewMode, lodgeIds, fromMonth, toMonth]);

  const evolucaoSeries = useMemo(() => {
    if (viewMode === "total") {
      return [
        {
          id: "total",
          name: "Total geral",
          color: "#1a2744",
          values: evolucao.total,
        },
      ];
    }
    return evolucao.series.map((s, i) => ({
      ...s,
      color: CATEGORICAL_COLORS[i % CATEGORICAL_COLORS.length],
    }));
  }, [evolucao, viewMode]);

  const first = evolucao.total[0] ?? 0;
  const last = evolucao.total[evolucao.total.length - 1] ?? 0;
  const growthPct =
    first > 0 ? Math.round(((last - first) / first) * 100) : null;
  const hasEvolutionData =
    evolucaoSeries.length > 0 &&
    evolucaoSeries.some((s) => s.values.some((v) => v > 0));

  return (
    <div className="space-y-5">
      <div>
        <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">
          Visualização
        </label>
        <Select
          value={report}
          onChange={(e) => setReport(e.target.value)}
          className="appearance-none border border-gray-200 rounded-xl pl-4 pr-9 py-3 text-sm font-semibold text-primary bg-white focus:outline-none focus:ring-2 focus:ring-gold/30 focus:border-gold transition-colors min-w-[280px]"
        >
          <option value="grau">Maçons por grau</option>
          <option value="loja">Obreiros por loja</option>
          <option value="evolucao">Evolução do número de obreiros</option>
        </Select>
      </div>

      {report === "grau" && (
        <>
          <div className="flex gap-3 flex-wrap bg-white border border-gray-100 rounded-xl p-4 shadow-sm">
            <div className="w-64">
              <LodgeCombobox
                lodges={lodges}
                value={grauLodgeId}
                onChange={setGrauLodgeId}
                allLabel="Todas as lojas"
              />
            </div>
            <Select
              value={grauStatus}
              onChange={(e) => setGrauStatus(e.target.value)}
            >
              <option value="">Todos os status</option>
              <option value="active">Ativos</option>
              <option value="inactive">Inativos</option>
              <option value="suspended">Suspensos</option>
            </Select>
          </div>

          <div className="bg-white border border-gray-100 rounded-xl shadow-sm p-7">
            <h2 className="font-serif text-lg font-bold text-primary mb-1">
              Maçons por grau
            </h2>
            <p className="text-sm text-gray-400 mb-7">
              {grauLodgeId
                ? lodges.find((l) => String(l.id) === String(grauLodgeId))?.name
                : "Todas as lojas"}{" "}
              · {grauStatus ? STATUS_LABELS[grauStatus] : "Todos os status"}
            </p>

            {grauData.total === 0 ? (
              <p className="text-center py-10 text-sm text-gray-400">
                Nenhum resultado para os filtros selecionados.
              </p>
            ) : (
              <div className="flex gap-12 items-center flex-wrap">
                <DonutChart
                  segments={grauData.counts.map((c) => ({
                    label: c.degree,
                    value: c.count,
                    color: DEGREE_COLORS[c.degree],
                  }))}
                  centerValue={grauData.total}
                  centerLabel="obreiros"
                />
                <div className="flex-1 min-w-[300px]">
                  {grauData.counts.map((c) => (
                    <div
                      key={c.degree}
                      className="flex items-center gap-3 py-2.5 border-b border-gray-50 last:border-b-0"
                    >
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: DEGREE_COLORS[c.degree] }}
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-baseline gap-2">
                          <span className="text-sm text-gray-700 font-medium">
                            {c.degree}
                          </span>
                          <span className="text-sm text-primary font-bold whitespace-nowrap">
                            {c.count}{" "}
                            <span className="text-xs text-gray-400 font-medium">
                              (
                              {grauData.total > 0
                                ? Math.round(
                                    (c.count / grauData.total) * 1000,
                                  ) / 10
                                : 0}
                              %)
                            </span>
                          </span>
                        </div>
                        <div className="h-[5px] bg-gray-100 rounded-full mt-1.5 overflow-hidden">
                          <div
                            className="h-full rounded-full"
                            style={{
                              width: `${grauData.total > 0 ? (c.count / grauData.total) * 100 : 0}%`,
                              backgroundColor: DEGREE_COLORS[c.degree],
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </>
      )}

      {report === "loja" && (
        <>
          <div className="flex gap-3 flex-wrap items-center bg-white border border-gray-100 rounded-xl p-4 shadow-sm">
            <Select
              value={lojaDegree}
              onChange={(e) => setLojaDegree(e.target.value)}
            >
              <option value="">Todos os graus</option>
              {DEGREES.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </Select>
            <Select
              value={lojaStatus}
              onChange={(e) => setLojaStatus(e.target.value)}
            >
              <option value="">Todos os status</option>
              <option value="active">Ativos</option>
              <option value="inactive">Inativos</option>
              <option value="suspended">Suspensos</option>
            </Select>
            <label className="inline-flex items-center gap-2 px-1 text-sm text-gray-600 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={onlyPrimary}
                onChange={(e) => setOnlyPrimary(e.target.checked)}
                className="w-4 h-4 rounded border-gray-300 text-gold focus:ring-gold/30 accent-gold"
              />
              Apenas que recolhem pela loja
            </label>
          </div>

          <div className="bg-white border border-gray-100 rounded-xl shadow-sm p-7">
            <h2 className="font-serif text-lg font-bold text-primary mb-1">
              Obreiros por loja
            </h2>
            <p className="text-sm text-gray-400 mb-7">
              {lojaDegree || "Todos os graus"} ·{" "}
              {lojaStatus ? STATUS_LABELS[lojaStatus] : "Todos os status"}
              {onlyPrimary ? " · Apenas que recolhem pela loja" : ""}
            </p>
            <HorizontalBarChart
              items={lojaData.map((l) => ({ label: l.name, value: l.count }))}
            />
          </div>
        </>
      )}

      {report === "evolucao" && (
        <>
          <div className="bg-white border border-gray-100 rounded-xl p-4 shadow-sm space-y-3.5">
            <div className="flex items-center gap-3 flex-wrap">
              <div className="inline-flex gap-0.5 bg-gray-50 rounded-lg p-0.5">
                <button
                  type="button"
                  onClick={() => setViewMode("total")}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                    viewMode === "total"
                      ? "bg-white text-primary shadow-sm"
                      : "text-gray-500"
                  }`}
                >
                  Total geral
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("byLodge")}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                    viewMode === "byLodge"
                      ? "bg-white text-primary shadow-sm"
                      : "text-gray-500"
                  }`}
                >
                  Por loja
                </button>
              </div>

              <input
                type="month"
                value={fromMonth}
                min={earliestMonth}
                max={toMonth}
                onChange={(e) => setFromMonth(e.target.value)}
                onClick={(e) => e.currentTarget.showPicker?.()}
                className="border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-primary bg-white focus:outline-none focus:ring-2 focus:ring-gold/30 focus:border-gold transition-colors cursor-pointer"
              />
              <span className="text-sm text-gray-400">até</span>
              <input
                type="month"
                value={toMonth}
                min={fromMonth}
                max={currentMonth}
                onChange={(e) => setToMonth(e.target.value)}
                onClick={(e) => e.currentTarget.showPicker?.()}
                className="border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-primary bg-white focus:outline-none focus:ring-2 focus:ring-gold/30 focus:border-gold transition-colors cursor-pointer"
              />
            </div>

            {viewMode === "byLodge" && (
              <div>
                <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">
                  Lojas
                </label>
                <div className="max-w-md">
                  <LodgeCombobox
                    lodges={lodges}
                    value={lodgeIds}
                    onChange={setLodgeIds}
                    multiple
                    placeholder="Buscar loja..."
                  />
                </div>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-white border border-gray-100 rounded-xl p-4 shadow-sm">
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">
                Total em {formatMonthLabel(toMonth)}
              </p>
              <p className="text-2xl font-bold text-primary">{last} obreiros</p>
            </div>
            <div className="bg-white border border-gray-100 rounded-xl p-4 shadow-sm">
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">
                Crescimento no período
              </p>
              <p
                className={`text-2xl font-bold ${
                  growthPct === null
                    ? "text-primary"
                    : growthPct >= 0
                      ? "text-green-700"
                      : "text-red-600"
                }`}
              >
                {growthPct === null
                  ? "—"
                  : `${growthPct >= 0 ? "+" : ""}${growthPct}%`}
              </p>
              <p className="text-xs text-gray-400 mt-0.5">
                desde {formatMonthLabel(fromMonth)} ({first} → {last})
              </p>
            </div>
          </div>

          <div className="bg-white border border-gray-100 rounded-xl shadow-sm p-7">
            <h2 className="font-serif text-lg font-bold text-primary mb-1">
              Evolução do número de obreiros
            </h2>
            <p className="text-sm text-gray-400 mb-5">
              {viewMode === "byLodge"
                ? `${lodgeIds.length} loja(s) selecionada(s)`
                : "Total geral"}{" "}
              · {formatMonthLabel(fromMonth)}–{formatMonthLabel(toMonth)}
            </p>
            {!hasEvolutionData ? (
              <p className="text-center py-10 text-sm text-gray-400">
                Nenhum dado para o período/lojas selecionados.
              </p>
            ) : (
              <EvolutionLineChart
                periods={evolucao.periods}
                series={evolucaoSeries}
              />
            )}
          </div>
        </>
      )}
    </div>
  );
}
