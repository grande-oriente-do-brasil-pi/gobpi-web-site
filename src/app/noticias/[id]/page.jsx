import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Building2, User, Calendar, Tag } from "lucide-react";
import { newsRepository } from "infra/repository";
import { listNewsPhotos } from "@/lib/newsPhotos";
import { sanitizeContent } from "@/lib/sanitizeHtml";
import PhotoGallery from "@/components/PhotoGallery";
import NewsViewBeacon from "@/components/NewsViewBeacon";

export const revalidate = 60;

export async function generateMetadata({ params }) {
  const { id } = await params;
  const noticia = await newsRepository.findById(id).catch(() => null);
  if (!noticia) return { title: "Notícia não encontrada" };
  return {
    title: noticia.title,
    description: noticia.summary,
  };
}

export default async function NoticiaPage({ params }) {
  const { id } = await params;

  let noticia = null;
  try {
    noticia = await newsRepository.findById(id);
  } catch {
    notFound();
  }

  if (!noticia) notFound();

  let photos = [];
  try {
    photos = await listNewsPhotos(noticia.id, noticia.lodge_id);
  } catch (e) {
    console.error("Erro ao listar fotos da notícia:", e.message);
  }

  return (
    <>
      <NewsViewBeacon newsId={noticia.id} />

      {/* Banner com capa */}
      <div className="relative bg-primary">
        {noticia.cover_url && (
          <div className="absolute inset-0 overflow-hidden">
            <img
              src={noticia.cover_url}
              alt={noticia.title}
              className="w-full h-full object-cover opacity-20"
            />
          </div>
        )}
        <div className="relative max-w-4xl mx-auto px-4 py-16">
          <Link
            href="/noticias"
            className="inline-flex items-center gap-2 text-gray-300 hover:text-gold text-sm mb-6 transition-colors"
          >
            <ArrowLeft size={14} /> Voltar às notícias
          </Link>

          {noticia.category && (
            <span className="inline-block text-xs font-semibold text-gold uppercase tracking-wider mb-3 bg-gold/10 px-3 py-1 rounded-full">
              {noticia.category}
            </span>
          )}

          <h1 className="text-white font-serif text-4xl font-bold leading-tight mb-4">
            {noticia.title}
          </h1>

          {noticia.summary && (
            <p className="text-gray-300 text-lg leading-relaxed">
              {noticia.summary}
            </p>
          )}

          <div className="flex flex-wrap gap-4 mt-6 text-sm text-gray-400">
            {noticia.published_at && (
              <span className="flex items-center gap-1.5">
                <Calendar size={13} className="text-gold" />
                {new Date(noticia.published_at).toLocaleDateString("pt-BR", {
                  day: "2-digit",
                  month: "long",
                  year: "numeric",
                })}
              </span>
            )}
            {noticia.author_name && (
              <span className="flex items-center gap-1.5">
                <User size={13} className="text-gold" />
                {noticia.author_name}
              </span>
            )}
            {noticia.lodge_name ? (
              <Link
                href={`/lojas-jurisdicionadas/${noticia.lodge_slug}`}
                className="flex items-center gap-1.5 hover:text-gold transition-colors"
              >
                <Building2 size={13} className="text-gold" />
                {noticia.lodge_name}
              </Link>
            ) : (
              <span className="flex items-center gap-1.5">
                <Building2 size={13} className="text-gold" />
                GOB-PI
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Conteúdo */}
      <section className="py-14 bg-white">
        <div className="max-w-3xl mx-auto px-4">
          {noticia.content ? (
            <div
              className="prose prose-lg max-w-none prose-headings:font-serif prose-headings:text-primary prose-a:text-gold"
              dangerouslySetInnerHTML={{
                __html: sanitizeContent(noticia.content),
              }}
            />
          ) : (
            <p className="text-gray-400 italic text-center py-12">
              Conteúdo não disponível.
            </p>
          )}

          {/* Galeria de fotos */}
          <PhotoGallery photos={photos} />

          {/* Keywords */}
          {noticia.keywords?.length > 0 && (
            <div className="mt-10 pt-6 border-t border-gray-100">
              <div className="flex items-center gap-2 flex-wrap">
                <Tag size={13} className="text-gold flex-shrink-0" />
                {noticia.keywords.map((kw) => (
                  <Link
                    key={kw}
                    href={`/noticias?q=${encodeURIComponent(kw)}`}
                    className="text-xs bg-gray-100 hover:bg-gold/10 hover:text-gold px-3 py-1 rounded-full transition-colors text-gray-600"
                  >
                    {kw}
                  </Link>
                ))}
              </div>
            </div>
          )}

          <div className="mt-10">
            <Link
              href="/noticias"
              className="inline-flex items-center gap-2 text-gold hover:text-gold-dark font-semibold text-sm transition-colors"
            >
              <ArrowLeft size={14} /> Voltar às notícias
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
