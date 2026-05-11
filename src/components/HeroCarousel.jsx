"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { img } from "@/lib/images";

const slides = [
  {
    id: 1,
    title: "Grande Oriente do Brasil - Piauí",
    subtitle: "Maçonaria Piauiense",
    description:
      "Tradição, fraternidade e trabalho pelo progresso moral e intelectual do povo piauiense há mais de 47 anos.",
    cta: { label: "Conheça o GOB-PI", href: "/sobre" },
  },
  {
    id: 2,
    title: "Lojas Jurisdicionadas",
    subtitle: "Maçonaria em todo o estado",
    description:
      "Conheça as 68 lojas jurisdicionadas ao Grande Oriente do Brasil - Piauí, espalhadas por todo o estado, promovendo a fraternidade e o desenvolvimento social.",
    cta: { label: "Saiba mais", href: "/lojas-jurisdicionadas" },
  },
  {
    id: 3,
    title: "Convênios e Parcerias",
    subtitle: "Serviços e descontos para toda a família maçônica",
    description:
      "O GOB-PI oferece uma rede de convênios e parcerias que proporcionam benefícios exclusivos para seus membros e suas famílias, fortalecendo o compromisso com o bem-estar e a qualidade de vida da comunidade maçônica.",
    cta: { label: "Saiba mais", href: "/convenios-e-parcerias" },
  },
  {
    id: 4,
    title: "Seja um Maçom",
    subtitle: "Venha fazer parte",
    description:
      "A Maçonaria é uma fraternidade que reúne homens de bem que buscam o aperfeiçoamento moral e o progresso da humanidade.",
    cta: { label: "Saiba Mais", href: "/maconaria" },
  },
];

export default function HeroCarousel() {
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);

  const next = useCallback(() => {
    setCurrent((c) => (c + 1) % slides.length);
  }, []);

  const prev = useCallback(() => {
    setCurrent((c) => (c - 1 + slides.length) % slides.length);
  }, []);

  useEffect(() => {
    if (paused) return;
    const timer = setInterval(next, 6000);
    return () => clearInterval(timer);
  }, [next, paused]);

  return (
    <div
      className="relative overflow-hidden"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Slides */}
      <div
        className="flex transition-transform duration-700 ease-in-out"
        style={{ transform: `translateX(-${current * 100}%)` }}
      >
        {slides.map((slide) => (
          <div
            key={slide.id}
            className="min-w-full relative"
            style={{
              background: "linear-gradient(135deg, #1a2744 0%, #111b30 100%)",
            }}
          >
            <div className="absolute inset-0 opacity-5">
              <div
                className="w-full h-full"
                style={{
                  backgroundImage: `repeating-linear-gradient(
                    45deg, transparent, transparent 40px,
                    rgba(197,151,58,0.3) 40px, rgba(197,151,58,0.3) 41px
                  )`,
                }}
              />
            </div>

            <div className="relative max-w-7xl mx-auto px-4 py-24 md:py-36 flex flex-col items-center text-center">
              <div className="mb-6 w-28 h-28 rounded-full border-2 border-gold flex items-center justify-center">
                <img
                  src={img("compass.png")}
                  alt="compasso e esquadro"
                  className="w-full h-full object-cover rounded-full"
                />
              </div>
              <p className="text-gold text-sm font-semibold uppercase tracking-[0.2em] mb-3">
                {slide.subtitle}
              </p>
              <h1 className="text-white font-serif text-4xl md:text-5xl lg:text-6xl font-bold mb-6 max-w-3xl leading-tight">
                {slide.title}
              </h1>
              <p className="text-gray-300 text-lg max-w-2xl mb-8 leading-relaxed">
                {slide.description}
              </p>
              <Link
                href={slide.cta.href}
                className="bg-gold hover:bg-gold-dark text-white px-8 py-4 rounded font-semibold text-lg transition-colors duration-200 shadow-lg"
              >
                {slide.cta.label}
              </Link>
            </div>
          </div>
        ))}
      </div>

      {/* Arrows */}
      <button
        onClick={prev}
        className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/20 hover:bg-white/40 text-white flex items-center justify-center transition-colors"
        aria-label="Anterior"
      >
        <ChevronLeft size={20} />
      </button>
      <button
        onClick={next}
        className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/20 hover:bg-white/40 text-white flex items-center justify-center transition-colors"
        aria-label="Próximo"
      >
        <ChevronRight size={20} />
      </button>

      {/* Dots */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2">
        {slides.map((_, i) => (
          <button
            key={i}
            onClick={() => setCurrent(i)}
            className={`w-3 h-3 rounded-full transition-all duration-300 ${
              i === current ? "bg-gold w-8" : "bg-white/50 hover:bg-white/80"
            }`}
            aria-label={`Slide ${i + 1}`}
          />
        ))}
      </div>
    </div>
  );
}
