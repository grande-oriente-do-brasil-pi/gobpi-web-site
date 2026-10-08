export default function DonutChart({ segments, centerValue, centerLabel }) {
  const total = segments.reduce((sum, s) => sum + s.value, 0) || 1;
  const radius = 70;
  const circumference = 2 * Math.PI * radius;
  const gap = 3;

  let cumulative = 0;
  const arcs = segments.map((s) => {
    const length = Math.max((s.value / total) * circumference - gap, 0);
    const offset = (cumulative / total) * circumference;
    cumulative += s.value;
    return { ...s, length, offset };
  });

  return (
    <div className="relative shrink-0" style={{ width: 220, height: 220 }}>
      <svg viewBox="0 0 200 200" width={220} height={220} style={{ transform: "rotate(-90deg)" }}>
        <circle cx="100" cy="100" r={radius} fill="none" stroke="#f3f4f6" strokeWidth="26" />
        {arcs.map((a) => (
          <circle
            key={a.label}
            cx="100"
            cy="100"
            r={radius}
            fill="none"
            stroke={a.color}
            strokeWidth="26"
            strokeLinecap="round"
            strokeDasharray={`${a.length} ${circumference - a.length}`}
            strokeDashoffset={-a.offset}
          />
        ))}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <div className="font-serif text-3xl font-bold text-primary leading-none">{centerValue}</div>
        <div className="text-[11px] text-gray-400 uppercase tracking-wider mt-1.5">{centerLabel}</div>
      </div>
    </div>
  );
}
