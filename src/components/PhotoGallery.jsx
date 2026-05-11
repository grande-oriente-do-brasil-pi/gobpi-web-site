"use client";

import { useState, useEffect, useCallback } from "react";
import { X, ChevronLeft, ChevronRight, Images } from "lucide-react";

export default function PhotoGallery({ photos }) {
  const [lightbox, setLightbox] = useState(null); // índice da foto aberta

  const close = useCallback(() => setLightbox(null), []);
  const prev = useCallback(() =>
    setLightbox((i) => (i > 0 ? i - 1 : photos.length - 1)), [photos.length]);
  const next = useCallback(() =>
    setLightbox((i) => (i < photos.length - 1 ? i + 1 : 0)), [photos.length]);

  useEffect(() => {
    if (lightbox === null) return;
    function onKey(e) {
      if (e.key === "ArrowLeft") prev();
      else if (e.key === "ArrowRight") next();
      else if (e.key === "Escape") close();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightbox, prev, next, close]);

  if (!photos.length) return null;

  return (
    <div className="mt-10 pt-8 border-t border-gray-100">
      <div className="flex items-center gap-2 mb-4">
        <Images size={15} className="text-gold" />
        <h3 className="font-serif font-bold text-primary text-base">
          Fotos ({photos.length})
        </h3>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {photos.map((photo, i) => (
          <button
            key={photo.key}
            onClick={() => setLightbox(i)}
            className="relative aspect-video overflow-hidden rounded-lg bg-gray-100 group focus:outline-none focus:ring-2 focus:ring-gold"
          >
            <img
              src={photo.url}
              alt={photo.alt}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors" />
          </button>
        ))}
      </div>

      {/* Lightbox */}
      {lightbox !== null && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center"
          onClick={close}
        >
          {/* Fechar */}
          <button
            onClick={close}
            className="absolute top-4 right-4 text-white/70 hover:text-white p-2"
            aria-label="Fechar"
          >
            <X size={24} />
          </button>

          {/* Contador */}
          <span className="absolute top-4 left-1/2 -translate-x-1/2 text-white/60 text-sm">
            {lightbox + 1} / {photos.length}
          </span>

          {/* Anterior */}
          {photos.length > 1 && (
            <button
              onClick={(e) => { e.stopPropagation(); prev(); }}
              className="absolute left-4 text-white/70 hover:text-white p-2"
              aria-label="Anterior"
            >
              <ChevronLeft size={32} />
            </button>
          )}

          {/* Imagem */}
          <img
            src={photos[lightbox].url}
            alt={photos[lightbox].alt}
            className="max-h-[85vh] max-w-[90vw] object-contain rounded-lg shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          />

          {/* Próxima */}
          {photos.length > 1 && (
            <button
              onClick={(e) => { e.stopPropagation(); next(); }}
              className="absolute right-4 text-white/70 hover:text-white p-2"
              aria-label="Próxima"
            >
              <ChevronRight size={32} />
            </button>
          )}

          {/* Caption */}
          {photos[lightbox].alt && (
            <p className="absolute bottom-4 left-1/2 -translate-x-1/2 text-white/60 text-sm text-center px-4">
              {photos[lightbox].alt}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
