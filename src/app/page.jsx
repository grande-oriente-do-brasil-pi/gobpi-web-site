import Link from "next/link";
import { img } from "@/lib/images";
import {
  Users,
  BookOpen,
  Building2,
  Award,
  ArrowRight,
  CalendarDays,
  MapPin,
  Clock,
} from "lucide-react";
import HeroCarousel from "@/components/HeroCarousel";
import NewsCard from "@/components/NewsCard";
import SectionLink from "@/components/SectionLink";
import NoticeModal from "@/components/NoticeModal";
import {
  eventsRepository,
  newsRepository,
  membersRepository,
  lodgesRepository,
  noticesRepository,
} from "infra/repository";
import { getGobNews } from "@/lib/gobNews";
import { sanitizeContent } from "@/lib/sanitizeHtml";

export const revalidate = 3600;

function calcYears() {
  const now = new Date();
  let years = now.getFullYear() - 1970;
  if (now < new Date(now.getFullYear(), 6, 25)) years--;
  return String(years);
}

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

export default async function HomePage() {
  let upcomingEvents = [];
  let latestNews = [];
  let totalMembers = null;
  let totalLodges = null;
  let totalCities = null;
  let activeNotices = [];
  try {
    [
      upcomingEvents,
      latestNews,
      totalMembers,
      totalLodges,
      totalCities,
      activeNotices,
    ] = await Promise.all([
      eventsRepository.getUpcoming({ limit: 5 }),
      newsRepository.getPublished({ limit: 5 }),
      membersRepository.countActive(),
      lodgesRepository.countActive(),
      lodgesRepository.countDistinctCities(),
      noticesRepository.getActive(),
    ]);
  } catch {
    // DB indisponível em desenvolvimento sem docker
  }

  const notices = activeNotices.map((n) => ({
    id: n.id,
    title: n.title,
    body: sanitizeContent(n.body),
  }));

  const stats = [
    {
      icon: Users,
      value: totalMembers ? `${totalMembers}+` : "-",
      label: "Maçons Ativos",
    },
    {
      icon: Building2,
      value: totalLodges ? String(totalLodges) : "-",
      label: "Lojas Filiadas",
    },
    { icon: Award, value: calcYears(), label: "Anos de História" },
    {
      icon: BookOpen,
      value: totalCities ? String(totalCities) : "-",
      label: "Municípios Alcançados",
    },
  ];

  const gobNews = await getGobNews({ limit: 5 });
  return (
    <>
      <NoticeModal notices={notices} />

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
                fundada há mais de {stats[2].value} anos. Com sede em Teresina,
                o GOB-PI atua em prol do desenvolvimento moral, intelectual e
                social do povo piauiense.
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

            <div className="relative">
              <div className="bg-primary rounded-2xl p-10 text-center shadow-2xl">
                <div
                  className="w-48 h-48 rounded-full overflow-hidden flex items-center justify-center mx-auto mb-6"
                  style={{ backgroundColor: "#C7DFF7" }}
                >
                  <img
                    src={img("gob-pi.jpg")}
                    alt="Logo do GOB-PI"
                    className="w-40 h-40 object-contain"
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
                    <p className="text-gold font-bold text-xl">1970</p>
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

      {/* Notícias + Agenda */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid lg:grid-cols-3 gap-10">
            {/* Notícias - 2/3 */}
            <div className="lg:col-span-2">
              <div className="flex items-end justify-between mb-8">
                <div>
                  <p className="text-gold text-sm font-semibold uppercase tracking-[0.2em] mb-3">
                    Fique Informado
                  </p>
                  <h2 className="section-title">Últimas Notícias</h2>
                  <div className="section-divider" />
                </div>
                <Link
                  href="/noticias"
                  className="hidden md:flex items-center gap-2 text-gold hover:text-gold-dark font-semibold transition-colors text-sm"
                >
                  Ver todas <ArrowRight size={14} />
                </Link>
              </div>
              <div className="grid sm:grid-cols-2 gap-6">
                {latestNews.map((n, i) => (
                  <NewsCard
                    key={n.id}
                    title={n.title}
                    excerpt={n.summary}
                    date={
                      n.published_at
                        ? new Date(n.published_at).toLocaleDateString("pt-BR", {
                            day: "2-digit",
                            month: "long",
                            year: "numeric",
                          })
                        : ""
                    }
                    category={n.category}
                    href={`/noticias/${n.id}`}
                    coverUrl={n.cover_url}
                    featured={i === 0}
                  />
                ))}
              </div>
            </div>

            {/* Agenda do Grão-Mestre - 1/3 */}
            <div>
              <div className="mb-8">
                <p className="text-gold text-sm font-semibold uppercase tracking-[0.2em] mb-3">
                  Compromissos
                </p>
                <h2 className="section-title">Agenda do Grão-Mestre</h2>
                <div className="section-divider" />
              </div>

              {upcomingEvents.length === 0 ? (
                <div className="bg-white rounded-xl p-6 text-center text-gray-400 text-sm border border-dashed border-gray-200">
                  Nenhum evento agendado.
                </div>
              ) : (
                <div className="space-y-4">
                  {upcomingEvents.map((event) => {
                    const date = new Date(event.event_date);
                    const day = date.toLocaleString("pt-BR", {
                      day: "2-digit",
                    });
                    const month = date
                      .toLocaleString("pt-BR", { month: "short" })
                      .replace(".", "")
                      .toUpperCase();
                    return (
                      <div
                        key={event.id}
                        className="bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow flex gap-4 overflow-hidden"
                      >
                        {/* Data */}
                        <div className="bg-primary text-white flex flex-col items-center justify-center px-4 py-3 flex-shrink-0 w-16">
                          <span className="font-bold text-xl leading-none">
                            {day}
                          </span>
                          <span className="text-gold text-xs font-semibold mt-1">
                            {month}
                          </span>
                        </div>
                        {/* Info */}
                        <div className="py-3 pr-4 flex flex-col justify-center min-w-0">
                          <p className="font-semibold text-primary text-sm leading-tight truncate">
                            {event.title}
                          </p>
                          {event.event_time && (
                            <p className="flex items-center gap-1 text-xs text-gray-400 mt-1">
                              <Clock size={10} /> {event.event_time.slice(0, 5)}
                            </p>
                          )}
                          {event.location && (
                            <p className="flex items-center gap-1 text-xs text-gray-400 mt-0.5 truncate">
                              <MapPin size={10} /> {event.location}
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              <Link
                href="/agenda"
                className="mt-6 flex items-center justify-center gap-2 text-sm font-semibold text-gold hover:text-gold-dark transition-colors"
              >
                <CalendarDays size={14} /> Ver agenda completa
              </Link>

              {/* Notícias do GOB */}
              <div className="mt-12">
                <div className="mb-6">
                  <p className="text-gold text-sm font-semibold uppercase tracking-[0.2em] mb-3">
                    Grande Oriente do Brasil
                  </p>
                  <h2 className="section-title">Notícias do GOB</h2>
                  <div className="section-divider" />
                </div>

                {gobNews.length === 0 ? (
                  <div className="bg-white rounded-xl p-6 text-center text-gray-400 text-sm border border-dashed border-gray-200">
                    Não foi possível carregar as notícias.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {gobNews.map((item, i) => (
                      <a
                        key={i}
                        href={item.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex gap-3 bg-white rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow group"
                      >
                        <div className="w-1 rounded-full bg-gold flex-shrink-0" />
                        <div className="min-w-0">
                          <p className="text-primary text-sm font-medium leading-snug group-hover:text-gold transition-colors line-clamp-2">
                            {item.title}
                          </p>
                          {item.date && (
                            <p className="text-gray-400 text-xs mt-1">
                              {item.date}
                            </p>
                          )}
                        </div>
                      </a>
                    ))}
                  </div>
                )}

                <a
                  href="https://www.gob.org.br"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-6 flex items-center justify-center gap-2 text-sm font-semibold text-gold hover:text-gold-dark transition-colors"
                >
                  Ver site do GOB <ArrowRight size={14} />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-gradient-to-br from-primary to-primary-dark relative overflow-hidden">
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
            <SectionLink
              href="/maconaria#como-ser"
              className="btn-primary text-center"
            >
              Saiba Como Ser Maçom
            </SectionLink>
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
