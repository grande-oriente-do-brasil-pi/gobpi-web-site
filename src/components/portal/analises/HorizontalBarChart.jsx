export default function HorizontalBarChart({ items, color = "#1a2744" }) {
  if (items.length === 0) {
    return <p className="text-center py-10 text-sm text-gray-400">Nenhum resultado para os filtros selecionados.</p>;
  }

  const max = Math.max(...items.map((i) => i.value), 1);

  return (
    <div className="space-y-3">
      {items.map((item) => (
        <div key={item.label} className="flex items-center gap-3">
          <div className="w-44 shrink-0 text-sm text-gray-600 truncate" title={item.label}>
            {item.label}
          </div>
          <div className="flex-1 h-6 bg-gray-50 rounded-md overflow-hidden">
            <div
              className="h-full rounded-md flex items-center justify-end px-2"
              style={{ width: `${(item.value / max) * 100}%`, backgroundColor: color }}
            >
              <span className="text-[11px] font-semibold text-white whitespace-nowrap">{item.value}</span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
