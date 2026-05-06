import Link from "next/link";
import { Users, BookOpen, Building2, Award, ArrowRight } from "lucide-react";
import HeroCarousel from "@/components/HeroCarousel";
import NewsCard from "@/components/NewsCard";

const news = [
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
];

const stats = [
  { icon: Users, value: "500+", label: "Maçons Ativos" },
  { icon: Building2, value: "40+", label: "Lojas Filiadas" },
  { icon: Award, value: "47", label: "Anos de História" },
  { icon: BookOpen, value: "100+", label: "Municípios Alcançados" },
];

const values = [
  {
    title: "Liberdade",
    description:
      "A Maçonaria defende a liberdade de pensamento, consciência e expressão como pilares fundamentais da dignidade humana.",
    icon: "🔓",
  },
  {
    title: "Igualdade",
    description:
      "Dentro do templo maçônico, todos os irmãos são iguais, independentemente de sua posição social, política ou religiosa.",
    icon: "⚖️",
  },
  {
    title: "Fraternidade",
    description:
      "O elo fraternal que une os maçons transcende fronteiras e culturas, promovendo solidariedade e ajuda mútua.",
    icon: "🤝",
  },
];

export default function HomePage() {
  return (
    <>
      {/* Hero */}
      <HeroCarousel />

      {/* Stats Banner */}
      <section className="bg-primary py-12">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {stats.map((stat) => (
              <div key={stat.label} className="text-center">
                <stat.icon className="text-gold mx-auto mb-2" size={28} />
                <p className="text-white font-serif text-3xl font-bold">
                  {stat.value}
                </p>
                <p className="text-gray-400 text-sm mt-1">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* About snippet */}
      <section className="py-20 bg-cream">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Text */}
            <div>
              <p className="text-gold text-sm font-semibold uppercase tracking-[0.2em] mb-3">
                Sobre nós
              </p>
              <h2 className="section-title">
                Grande Oriente do Brasil - Piauí
              </h2>
              <div className="section-divider" />
              <p className="text-gray-600 leading-relaxed mb-4">
                O Grande Oriente do Brasil - Piauí (GOB-PI) é a potência
                maçônica que congrega as lojas simbólicas do estado do Piauí,
                fundada há mais de 47 anos. Com sede em Teresina, o GOB-PI atua
                em prol do desenvolvimento moral, intelectual e social do povo
                piauiense.
              </p>
              <p className="text-gray-600 leading-relaxed mb-6">
                Atuamos de forma dinâmica e harmoniosa, construindo nossa
                história em contato com as aspirações sociais da população,
                praticando um caminho contínuo de transformação positiva na
                sociedade.
              </p>
              <Link
                href="/sobre"
                className="btn-primary inline-flex items-center gap-2"
              >
                Conheça Nossa História
                <ArrowRight size={16} />
              </Link>
            </div>

            {/* Visual */}
            <div className="relative">
              <div className="bg-primary rounded-2xl p-10 text-center shadow-2xl">
                <div className="w-40 h-40 rounded-full border-4 border-gold mx-auto mb-6 overflow-hidden flex items-center justify-center">
                  <img
                    src="/images/logo.png"
                    alt="Logo do GOB-PI"
                    className="w-full h-full object-cover block"
                  />
                </div>
                <h3 className="text-white font-serif text-2xl font-bold mb-2">
                  GOB-PI
                </h3>
                <p className="text-gray-400 text-sm mb-6">
                  Grande Oriente do Brasil - Piauí
                </p>
                <div className="border-t border-white/10 pt-6 grid grid-cols-3 gap-4">
                  <div>
                    <p className="text-gold font-bold text-xl">1977</p>
                    <p className="text-gray-500 text-xs">Fundação</p>
                  </div>
                  <div>
                    <p className="text-gold font-bold text-xl">PI</p>
                    <p className="text-gray-500 text-xs">Estado</p>
                  </div>
                  <div>
                    <p className="text-gold font-bold text-xl">GOB</p>
                    <p className="text-gray-500 text-xs">Filiação</p>
                  </div>
                </div>
              </div>
              {/* Decorative accent */}
              <div className="absolute -bottom-4 -right-4 w-24 h-24 bg-gold/20 rounded-2xl -z-10" />
              <div className="absolute -top-4 -left-4 w-16 h-16 bg-primary/20 rounded-2xl -z-10" />
            </div>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-12">
            <p className="text-gold text-sm font-semibold uppercase tracking-[0.2em] mb-3">
              Nossos Princípios
            </p>
            <h2 className="section-title">
              Liberdade, Igualdade e Fraternidade
            </h2>
            <div className="section-divider mx-auto" />
            <p className="text-gray-600 max-w-2xl mx-auto">
              Os três grandes pilares que sustentam a filosofia maçônica e guiam
              cada irmão em sua jornada de aperfeiçoamento.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {values.map((value) => (
              <div
                key={value.title}
                className="text-center p-8 rounded-xl border border-gray-100 hover:border-gold hover:shadow-lg transition-all duration-300 group"
              >
                <div className="text-5xl mb-4">{value.icon}</div>
                <h3 className="font-serif font-bold text-primary text-xl mb-3 group-hover:text-gold transition-colors">
                  {value.title}
                </h3>
                <p className="text-gray-600 text-sm leading-relaxed">
                  {value.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* News */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-end justify-between mb-10">
            <div>
              <p className="text-gold text-sm font-semibold uppercase tracking-[0.2em] mb-3">
                Fique Informado
              </p>
              <h2 className="section-title">Últimas Notícias</h2>
              <div className="section-divider" />
            </div>
            <Link
              href="/noticias"
              className="hidden md:flex items-center gap-2 text-gold hover:text-gold-dark font-semibold transition-colors"
            >
              Ver todas <ArrowRight size={16} />
            </Link>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {news.map((item) => (
              <NewsCard key={item.id} {...item} />
            ))}
          </div>

          <div className="text-center mt-8 md:hidden">
            <Link
              href="/noticias"
              className="btn-outline inline-flex items-center gap-2"
            >
              Ver todas as notícias <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* CTA - Seja Maçom */}
      <section className="py-20 bg-gradient-to-br from-primary to-primary-dark relative overflow-hidden">
        <div className="absolute inset-0 opacity-5">
          <div
            className="w-full h-full"
            style={{
              backgroundImage: `repeating-linear-gradient(
                45deg,
                transparent,
                transparent 40px,
                rgba(197,151,58,0.5) 40px,
                rgba(197,151,58,0.5) 41px
              )`,
            }}
          />
        </div>
        <div className="relative max-w-3xl mx-auto px-4 text-center">
          <p className="text-gold text-sm font-semibold uppercase tracking-[0.2em] mb-4">
            Faça parte
          </p>
          <h2 className="text-white font-serif text-4xl font-bold mb-4">
            Seja um Maçom
          </h2>
          <p className="text-gray-300 text-lg mb-8 leading-relaxed">
            A Maçonaria convida homens de bem que buscam o aperfeiçoamento
            pessoal e o bem da humanidade. Se você compartilha desses valores,
            venha conhecer a nossa fraternidade.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/maconaria" className="btn-primary text-center">
              Saiba Como Ser Maçom
            </Link>
            <Link
              href="/contato"
              className="btn-outline text-center border-white text-white hover:bg-white hover:text-primary"
            >
              Entre em Contato
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
