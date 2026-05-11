"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Building2 } from "lucide-react";

export default function NewsLodgeFilter({ lodges, selectedLodgeId }) {
  const router = useRouter();
  const searchParams = useSearchParams();

  function handleChange(e) {
    const params = new URLSearchParams(searchParams);
    if (e.target.value) {
      params.set("lodge", e.target.value);
    } else {
      params.delete("lodge");
    }
    params.delete("pagina");
    router.push(`/noticias?${params.toString()}`);
  }

  return (
    <div className="relative">
      <Building2
        size={14}
        className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
      />
      <select
        value={selectedLodgeId ?? ""}
        onChange={handleChange}
        className={`pl-8 pr-8 py-2 rounded-full text-sm font-medium border transition-colors appearance-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-gold ${
          selectedLodgeId
            ? "bg-primary text-white border-primary"
            : "bg-gray-100 text-gray-600 border-gray-100 hover:bg-gold/10 hover:text-gold hover:border-gold/20"
        }`}
      >
        <option value="">Todas as lojas</option>
        {lodges.map((l) => (
          <option key={l.id} value={l.id}>
            {l.name}
          </option>
        ))}
      </select>
    </div>
  );
}
