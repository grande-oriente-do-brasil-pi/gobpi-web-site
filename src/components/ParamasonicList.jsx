import { MapPin } from "lucide-react";
import { sortUnidadesByNumber } from "@/lib/paramasonic";

export default function ParamasonicList({ unidades }) {
  if (unidades.length === 0) {
    return (
      <p className="text-gray-400 italic text-sm text-center py-8">
        Nenhuma unidade cadastrada.
      </p>
    );
  }

  return (
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
      {sortUnidadesByNumber(unidades).map((u) => (
        <div
          key={u.id}
          className="bg-white rounded-xl shadow-sm border border-transparent overflow-hidden"
        >
          <div className="bg-primary px-5 py-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gold/20 border border-gold flex items-center justify-center flex-shrink-0">
              <span className="text-gold font-serif font-bold text-xs">
                {u.type == "filhas-de-jo" ? "#" + u.number : u.number}
              </span>
            </div>
            <h3 className="text-white font-serif font-semibold text-sm leading-tight line-clamp-2">
              {u.name}
            </h3>
          </div>

          <div className="px-5 py-4">
            <p className="flex items-center gap-2 text-xs text-gray-500">
              <MapPin size={12} className="text-gold flex-shrink-0" />
              {u.city ?? "-"} - PI
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}
