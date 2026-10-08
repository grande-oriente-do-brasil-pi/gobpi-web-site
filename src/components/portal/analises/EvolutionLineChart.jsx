"use client";

import { useRef, useState } from "react";
import { formatMonthLabel } from "@/lib/member-analytics";

const WIDTH = 900;
const HEIGHT = 320;
const PAD_LEFT = 44;
const PAD_RIGHT = 64;
const PAD_TOP = 20;
const PAD_BOTTOM = 30;
const MAX_X_LABELS = 10;

function niceMax(value) {
  if (value <= 0) return 10;
  const exponent = Math.floor(Math.log10(value));
  const base = 10 ** exponent;
  const fraction = value / base;
  const niceFraction = fraction <= 1 ? 1 : fraction <= 2 ? 2 : fraction <= 5 ? 5 : 10;
  return niceFraction * base;
}

export default function EvolutionLineChart({ periods, series }) {
  const svgRef = useRef(null);
  const [hoverIndex, setHoverIndex] = useState(null);

  const plotW = WIDTH - PAD_LEFT - PAD_RIGHT;
  const plotH = HEIGHT - PAD_TOP - PAD_BOTTOM;
  const max = niceMax(Math.max(1, ...series.flatMap((s) => s.values)));

  const x = (i) => PAD_LEFT + (periods.length > 1 ? (i / (periods.length - 1)) * plotW : plotW / 2);
  const y = (v) => PAD_TOP + plotH - (v / max) * plotH;

  const ticks = [0, 0.25, 0.5, 0.75, 1].map((f) => Math.round(max * f));
  const showDirectLabels = series.length <= 4;
  const labelStep = Math.max(1, Math.ceil(periods.length / MAX_X_LABELS));

  function handleMove(e) {
    const rect = svgRef.current.getBoundingClientRect();
    const relX = ((e.clientX - rect.left) / rect.width) * WIDTH;
    const ratio = periods.length > 1 ? (relX - PAD_LEFT) / plotW : 0;
    const idx = Math.round(ratio * (periods.length - 1));
    setHoverIndex(Math.min(Math.max(idx, 0), periods.length - 1));
  }

  const hoverLeftPct = hoverIndex !== null ? (x(hoverIndex) / WIDTH) * 100 : null;

  return (
    <div>
      {series.length >= 2 && (
        <div className="flex flex-wrap gap-x-5 gap-y-2 mb-4">
          {series.map((s) => (
            <span key={s.id} className="inline-flex items-center gap-1.5 text-sm text-gray-600">
              <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: s.color }} />
              {s.name}
            </span>
          ))}
        </div>
      )}

      <div className="relative w-full">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          width="100%"
          height="auto"
          className="block overflow-visible"
          onMouseMove={handleMove}
          onMouseLeave={() => setHoverIndex(null)}
        >
          {ticks.map((t) => (
            <g key={t}>
              <line x1={PAD_LEFT} y1={y(t)} x2={WIDTH - PAD_RIGHT} y2={y(t)} stroke="#f3f4f6" strokeWidth="1" />
              <text x={PAD_LEFT - 8} y={y(t) + 4} textAnchor="end" fontSize="11" fill="#9ca3af">
                {t}
              </text>
            </g>
          ))}

          {periods.map(
            (p, i) =>
              i % labelStep === 0 && (
                <text key={p} x={x(i)} y={HEIGHT - PAD_BOTTOM + 18} textAnchor="middle" fontSize="11" fill="#9ca3af">
                  {formatMonthLabel(p)}
                </text>
              ),
          )}

          {hoverIndex !== null && (
            <line
              x1={x(hoverIndex)}
              y1={PAD_TOP}
              x2={x(hoverIndex)}
              y2={HEIGHT - PAD_BOTTOM}
              stroke="#d1d5db"
              strokeWidth="1.5"
              strokeDasharray="3,3"
            />
          )}

          {series.map((s) => (
            <polyline
              key={s.id}
              fill="none"
              stroke={s.color}
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              points={s.values.map((v, i) => `${x(i)},${y(v)}`).join(" ")}
            />
          ))}

          {hoverIndex !== null &&
            series.map((s) => (
              <circle
                key={s.id}
                cx={x(hoverIndex)}
                cy={y(s.values[hoverIndex])}
                r="4"
                fill={s.color}
                stroke="#ffffff"
                strokeWidth="2"
              />
            ))}

          {showDirectLabels &&
            series.map((s) => (
              <text
                key={s.id}
                x={x(periods.length - 1) + 10}
                y={y(s.values[periods.length - 1]) + 4}
                fontSize="12"
                fontWeight="700"
                fill={s.color}
              >
                {s.values[periods.length - 1]}
              </text>
            ))}
        </svg>

        {hoverIndex !== null && (
          <div
            className="absolute top-1.5 min-w-[150px] rounded-lg bg-primary text-white text-xs px-3 py-2.5 shadow-lg pointer-events-none"
            style={{ left: `${hoverLeftPct}%`, transform: "translateX(-10%)" }}
          >
            <div className="font-serif font-bold mb-1.5">{formatMonthLabel(periods[hoverIndex])}</div>
            {series.map((s) => (
              <div key={s.id} className="flex items-center justify-between gap-3 py-0.5">
                <span className="inline-flex items-center gap-1.5 truncate">
                  <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: s.color }} />
                  {s.name}
                </span>
                <span className="font-semibold">{s.values[hoverIndex]}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
