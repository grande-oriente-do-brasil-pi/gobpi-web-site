import type { Metadata } from "next";
import Link from "next/link";
import NewsCard from "@/components/NewsCard";

export const metadata: Metadata = {
  title: "Notícias",
  description:
    "Acompanhe as últimas notícias e eventos do Grande Oriente do Brasil - Piauí.",
};

const allNews = [
  {
    id: 1,
    title: "Abertura do Ano Maçônico 2025 reúne mais de 800 irmãos em Teresina",
    excerpt:
      "A solenidade de abertura do ano maçônico reuniu representantes de lojas de todo o Piauí, celebrando a fraternidade e os objetivos da Ordem para o novo ciclo.",
    date: "15 de março de 2025",
    category: "Institucional",
    href: "/noticias/abertura-ano-maconico-2025",
    featured: true,
  },
  {
    id: 2,
    title: "GOB-PI realiza campanha de doação de sangue em Teresina",
    excerpt:
      "Em parceria com o Hemopi, o Grande Oriente do Brasil - Piauí promoveu uma campanha de doação de sangue com grande participação da comunidade maçônica.",
    date: "08 de março de 2025",
    category: "Ação Social",
    href: "/noticias/campanha-doacao-sangue",
    featured: false,
  },
  {
    id: 3,
    title: "Fundação da Loja Eurípedes Barbosa Nunes no Oriente do Piauí",
    excerpt:
      "Mais uma loja é fundada sob a jurisdição do GOB-PI, fortalecendo a presença maçônica no estado e ampliando o alcance da fraternidade piauiense.",
    date: "22 de fevereiro de 2025",
    category: "Lojas",
    href: "/noticias/fundacao-loja-euripedes",
    featured: false,
  },
  {
    id: 4,
    title: "Semana de Educação Maçônica reforça valores da Ordem",
    excerpt:
      "O GOB-PI promoveu uma série de palestras e atividades para os membros de suas lojas filiadas, com foco no desenvolvimento moral e intelectual dos irmãos.",
    date: "10 de fevereiro de 2025",
    category: "Educação",
    href: "/noticias/semana-educacao-maconica",
    featured: false,
  },
  {
    id: 5,
    title: "GOB-PI participa de encontro nacional de Grandes Orientes",
    excerpt:
      "Representantes do Grande Oriente do Brasil - Piauí participaram do encontro anual de potências estaduais, discutindo pautas estratégicas para a Maçonaria brasileira.",
    date: "28 de janeiro de 2025",
    category: "Institucional",
    href: "/noticias/encontro-nacional",
    featured: false,
  },
  {
    id: 6,
    title: "Maçonaria Piauiense comemora marco histórico com mais de 47 anos",
    excerpt:
      "O Grande Oriente do Brasil - Piauí celebra sua trajetória de mais de quatro décadas de trabalho em prol da sociedade piauiense, reafirmando seus compromissos para o futuro.",
    date: "15 de janeiro de 2025",
    category: "Institucional",
    href: "/noticias/aniversario-gob-pi",
    featured: false,
  },
];

const categories = [
  "Todas",
  "Institucional",
  "Ação Social",
  "Lojas",
  "Educação",
  "Eventos",
];

export default function NoticiasPage() {
  return (
    <>
      {/* Page header */}
      <div className="bg-gradient-to-br from-primary to-primary-dark py-20 text-center relative overflow-hidden">
        <div className="absolute inset-0 opacity-5">
          <div
            className="w-full h-full"
            style={{
              backgroundImage: `repeating-linear-gradient(
                45deg, transparent, transparent 40px,
                rgba(197,151,58,0.5) 40px, rgba(197,151,58,0.5) 41px
              )`,
            }}
          />
        </div>
        <div className="relative max-w-3xl mx-auto px-4">
          <p className="text-gold text-sm font-semibold uppercase tracking-[0.2em] mb-3">
            Fique por dentro
          </p>
          <h1 className="text-white font-serif text-5xl font-bold mb-4">
            Notícias
          </h1>
          <p className="text-gray-300 text-lg">
            Acompanhe as últimas notícias e eventos da Maçonaria Piauiense.
          </p>
        </div>
      </div>

      {/* Breadcrumb */}
      <div className="bg-gray-50 py-3 border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 text-sm text-gray-500">
          <Link href="/" className="hover:text-gold transition-colors">
            Home
          </Link>
          <span className="mx-2">›</span>
          <span className="text-primary font-medium">Notícias</span>
        </div>
      </div>

      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          {/* Categories filter */}
          <div className="flex flex-wrap gap-2 mb-10">
            {categories.map((cat) => (
              <button
                key={cat}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                  cat === "Todas"
                    ? "bg-gold text-white"
                    : "bg-gray-100 text-gray-600 hover:bg-gold hover:text-white"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* News grid */}
          <div className="grid md:grid-cols-2 gap-6">
            {allNews.map((item) => (
              <NewsCard key={item.id} {...item} />
            ))}
          </div>

          {/* Pagination placeholder */}
          <div className="flex justify-center gap-2 mt-12">
            {[1, 2, 3].map((page) => (
              <button
                key={page}
                className={`w-10 h-10 rounded font-medium text-sm transition-colors ${
                  page === 1
                    ? "bg-gold text-white"
                    : "bg-gray-100 text-gray-600 hover:bg-gold hover:text-white"
                }`}
              >
                {page}
              </button>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
