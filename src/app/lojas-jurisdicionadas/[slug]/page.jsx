import Link from "next/link";
import { notFound } from "next/navigation";
import { MapPin, Calendar, BookOpen, Clock } from "lucide-react";
import {
  lodgesRepository,
  newsRepository,
  memberLodgesRepository,
} from "infra/repository";
import NewsCard from "@/components/NewsCard";
import { sanitizeContent } from "@/lib/sanitizeHtml";
import { img } from "@/lib/images";

export const revalidate = 60;

const presentationOrder = [
  "Venerável Mestre",
  "1º Vigilante",
  "2º Vigilante",
  "Orador",
  "Secretário",
  "Tesoureiro",
  "Chanceler",
  "Deputado Federal",
  "Deputado Estadual",
];

export async function generateMetadata({ params }) {
  const { slug } = await params;
  let lodge = null;
  try {
    lodge = await lodgesRepository.findBySlug(slug);
  } catch {
    // ignore
  }
  if (!lodge) return { title: "Loja não encontrada" };
  const aboutText = lodge.about?.replace(/<[^>]+>/g, " ").trim();
  return {
    title: lodge.name,
    description:
      aboutText || `Loja ${lodge.name} - ${lodge.city}, PI. Filiada ao GOB-PI.`,
  };
}

export default async function LodgePage({ params }) {
  const { slug } = await params;
  let lodge = null;
  try {
    lodge = await lodgesRepository.findBySlug(slug);
  } catch {
    // DB indisponível
  }

  if (!lodge) notFound();

  let lodgeNews = [];
  try {
    lodgeNews = await newsRepository.getPublished({
      lodgeId: lodge.id,
      limit: 5,
    });
  } catch {
    // DB indisponível
  }

  let diretoria = [];
  try {
    diretoria = await memberLodgesRepository.findLodgeDirectory(lodge.id);
  } catch {
    // DB indisponível
  }

  const foundingYear = lodge.founding_date
    ? new Date(lodge.founding_date).toLocaleDateString("pt-BR", {
        day: "2-digit",
        month: "long",
        year: "numeric",
      })
    : null;

  const streetPart = [
    lodge.address?.street_name,
    lodge.address?.street_number,
  ]
    .filter(Boolean)
    .join(", ");
  const neighborhoodPart = lodge.address?.neighborhood
    ? `Bairro ${lodge.address.neighborhood}`
    : null;
  const localPart = [streetPart, neighborhoodPart].filter(Boolean).join(". ");
  const addressParts = [localPart, lodge.city && `${lodge.city} - PI`].filter(
    Boolean,
  );
  const addressValue = addressParts.length ? addressParts.join(", ") : null;

  const infoItems = [
    lodge.rite && { icon: BookOpen, label: "Rito", value: lodge.rite },
    foundingYear && { icon: Calendar, label: "Fundação", value: foundingYear },
    lodge.meeting_day && {
      icon: Clock,
      label: "Reuniões",
      value: `${lodge.meeting_day}${lodge.meeting_frequency ? ` · ${lodge.meeting_frequency}` : ""}`,
    },
    addressValue && {
      icon: MapPin,
      label: "Endereço",
      value: addressValue,
    },
  ].filter(Boolean);

  return (
    <>
      {/* Header */}
      <div className="bg-gradient-to-br from-primary to-primary-dark py-20 text-center relative overflow-hidden">
        <div
          className="absolute inset-0 opacity-5"
          style={{
            backgroundImage: `repeating-linear-gradient(
              45deg, transparent, transparent 40px,
              rgba(197,151,58,0.5) 40px, rgba(197,151,58,0.5) 41px
            )`,
          }}
        />
        <div className="relative max-w-3xl mx-auto px-4">
          <p className="text-gold text-sm font-semibold uppercase tracking-[0.2em] mb-3">
            Loja nº {lodge.id} · {lodge.rite}
          </p>
          {lodge.logo_url && (
            <div className="w-28 h-28 rounded-full bg-white mx-auto mb-3 overflow-hidden shadow-md">
              <img
                src={img(lodge.logo_url)}
                alt={`Logo da ${lodge.name}`}
                className="w-full h-full object-cover rounded-full"
              />
            </div>
          )}
          <h1 className="text-white font-serif text-4xl md:text-5xl font-bold mb-3">
            {lodge.name}
          </h1>
          {lodge.city && (
            <p className="text-gray-300 text-lg flex items-center justify-center gap-2">
              <MapPin size={16} /> {lodge.city} - PI
            </p>
          )}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-16">
        <div className="grid lg:grid-cols-3 gap-10">
          {/* Sidebar com infos */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden sticky top-24">
              <div className="bg-primary px-6 py-5 flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gold/20 border border-gold flex items-center justify-center flex-shrink-0">
                  <span className="text-gold font-serif font-bold text-sm">
                    {lodge.id}
                  </span>
                </div>
                <div>
                  <p className="text-white font-semibold text-sm leading-tight">
                    {lodge.name}
                  </p>
                  <span
                    className={`text-xs font-medium ${lodge.status === "active" ? "text-green-400" : "text-gray-400"}`}
                  >
                    {lodge.status === "active" ? "● Ativa" : "● Inativa"}
                  </span>
                </div>
              </div>
              <div className="divide-y divide-gray-100">
                {infoItems.map(({ icon: Icon, label, value, href }) => (
                  <div key={label} className="flex items-start gap-3 px-6 py-4">
                    <Icon
                      size={15}
                      className="text-gold flex-shrink-0 mt-0.5"
                    />
                    <div className="min-w-0">
                      <p className="text-xs text-gray-400 mb-0.5">{label}</p>
                      {href ? (
                        <a
                          href={href}
                          className="text-sm text-primary font-medium hover:text-gold transition-colors truncate block"
                        >
                          {value}
                        </a>
                      ) : (
                        <p className="text-sm text-primary font-medium">
                          {value}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Conteúdo principal */}
          <div className="lg:col-span-2 space-y-10">
            {/* Sobre */}
            <section>
              <div className="flex items-center gap-3 mb-4">
                <h2 className="section-title mb-0">Sobre a Loja</h2>
              </div>
              <div className="w-12 h-1 bg-gold mb-6" />
              {lodge.about ? (
                <div
                  className="prose prose-lg max-w-none text-gray-600 prose-headings:font-serif prose-headings:text-primary prose-a:text-gold"
                  dangerouslySetInnerHTML={{
                    __html: sanitizeContent(lodge.about),
                  }}
                />
              ) : (
                <p className="text-gray-400 italic text-sm">
                  As informações sobre esta loja serão preenchidas em breve.
                </p>
              )}
            </section>

            {/* Diretoria */}
            <section>
              <h2 className="section-title mb-0">Diretoria</h2>
              <div className="w-12 h-1 bg-gold mb-6" />
              <div className="grid sm:grid-cols-1 lg:grid-cols-1 gap-1 mb-6">
                {(() => {
                  const position = presentationOrder[0];
                  const membro = diretoria.find((m) => m.position === position);
                  return (
                    <div
                      key={position}
                      className="card p-6 text-center flex flex-col"
                    >
                      <p className="text-xs text-gold font-semibold uppercase tracking-wide mb-1">
                        {position}
                      </p>
                      <p className="text-gray-600 text-sm">
                        {membro ? membro.name : "Cargo em aberto"}
                      </p>
                    </div>
                  );
                })()}
              </div>
              <div className="grid sm:grid-cols-2 lg:grid-cols-2 gap-1">
                {presentationOrder.slice(1).map((position) => {
                  const membro = diretoria.find((m) => m.position === position);
                  return (
                    <div
                      key={position}
                      className="card p-6 text-center flex flex-col"
                    >
                      <p className="text-xs text-gold font-semibold uppercase tracking-wide mb-1">
                        {position}
                      </p>
                      <p className="text-gray-600 text-sm">
                        {membro ? membro.name : "Cargo em aberto"}
                      </p>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Notícias */}
            <section>
              <div className="flex items-center justify-between mb-4">
                <h2 className="section-title mb-0">Notícias</h2>
                {lodgeNews.length > 0 && (
                  <Link
                    href={`/noticias?lodge=${encodeURIComponent(lodge.id)}`}
                    className="text-sm text-gold hover:text-gold-dark font-semibold transition-colors"
                  >
                    Ver todas →
                  </Link>
                )}
              </div>
              <div className="w-12 h-1 bg-gold mb-6" />
              {lodgeNews.length === 0 ? (
                <div className="bg-gray-50 rounded-xl p-8 text-center text-gray-400 border border-dashed border-gray-200">
                  <p className="text-sm">
                    Nenhuma notícia publicada para esta loja ainda.
                  </p>
                </div>
              ) : (
                <div className="grid sm:grid-cols-2 gap-5">
                  {lodgeNews.map((n, i) => (
                    <NewsCard
                      key={n.id}
                      title={n.title}
                      excerpt={n.summary}
                      date={
                        n.published_at
                          ? new Date(n.published_at).toLocaleDateString(
                              "pt-BR",
                              {
                                day: "2-digit",
                                month: "long",
                                year: "numeric",
                              },
                            )
                          : ""
                      }
                      category={n.category}
                      href={`/noticias/${n.id}`}
                      coverUrl={n.cover_url}
                      featured={i === 0 && lodgeNews.length > 2}
                    />
                  ))}
                </div>
              )}
            </section>
          </div>
        </div>
      </div>
    </>
  );
}
