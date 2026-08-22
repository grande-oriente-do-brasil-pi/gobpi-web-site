"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, Home, RotateCcw } from "lucide-react";

export default function ErrorPage({ error, reset }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="min-h-[70vh] flex items-center justify-center bg-gradient-to-br from-primary to-primary-dark px-4 py-20 text-center relative overflow-hidden">
      <div
        className="absolute inset-0 opacity-5 pointer-events-none"
        style={{
          backgroundImage: `repeating-linear-gradient(
            45deg, transparent, transparent 40px,
            rgba(197,151,58,0.5) 40px, rgba(197,151,58,0.5) 41px
          )`,
        }}
      />
      <div className="relative max-w-lg">
        <div className="w-20 h-20 mx-auto mb-6 rounded-full border-2 border-gold flex items-center justify-center">
          <AlertTriangle size={32} className="text-gold" />
        </div>
        <p className="text-gold text-sm font-semibold uppercase tracking-[0.2em] mb-3">
          Erro inesperado
        </p>
        <h1 className="text-white font-serif text-3xl md:text-4xl font-bold mb-4">
          Algo deu errado
        </h1>
        <p className="text-gray-300 text-base mb-8">
          Não foi possível carregar esta página. Tente novamente ou volte
          para o início.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <button
            onClick={() => reset()}
            className="inline-flex items-center justify-center gap-2 bg-gold hover:bg-gold-dark text-white px-6 py-3 rounded-lg font-semibold transition-colors"
          >
            <RotateCcw size={16} /> Tentar novamente
          </button>
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 border border-white/30 hover:border-gold text-white hover:text-gold px-6 py-3 rounded-lg font-semibold transition-colors"
          >
            <Home size={16} /> Voltar ao início
          </Link>
        </div>
      </div>
    </div>
  );
}
