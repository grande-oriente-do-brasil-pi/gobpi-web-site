import { getServerSession } from "next-auth";
import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { authOptions } from "@/lib/auth";
import { isCommunicationSecretary } from "@/lib/authz";
import { newsRepository } from "infra/repository";
import { listNewsPhotos } from "@/lib/newsPhotos";
import { sanitizeContent } from "@/lib/sanitizeHtml";
import { ArrowLeft, Building2, User, Calendar, Tag } from "lucide-react";
import PhotoGallery from "@/components/PhotoGallery";
import ReviewActions from "@/components/portal/ReviewActions";

// A aprovação pode publicar no Instagram (converte as fotos e espera o
// processamento da Meta), o que leva mais que o padrão.
export const maxDuration = 120;

export default async function RevisaoDetalhe({ params }) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.gobPosition) redirect("/portal");

  const { id } = await params;
  const noticia = await newsRepository.findById(id, "draft").catch(() => null);
  if (!noticia || noticia.status !== "draft") notFound();

  let photos = [];
  try {
    photos = await listNewsPhotos(noticia.id, noticia.lodge_id);
  } catch {}

  return (
    <>
      <div className="bg-gradient-to-br from-primary to-primary-dark py-12">
        <div className="max-w-4xl mx-auto px-4">
          <Link
            href="/portal/revisao"
            className="inline-flex items-center gap-2 text-gray-300 hover:text-gold text-sm mb-6 transition-colors"
          >
            <ArrowLeft size={14} /> Voltar à lista
          </Link>

          <div className="inline-flex items-center gap-1.5 bg-yellow-400/20 text-yellow-300 text-xs font-semibold px-3 py-1 rounded-full mb-3">
            Aguardando revisão
          </div>

          {noticia.category && (
            <span className="ml-2 inline-block text-xs font-semibold text-gold uppercase tracking-wider bg-gold/10 px-3 py-1 rounded-full">
              {noticia.category}
            </span>
          )}

          <h1 className="text-white font-serif text-3xl font-bold leading-tight mt-3 mb-4">
            {noticia.title}
          </h1>

          {noticia.summary && (
            <p className="text-gray-300 text-base leading-relaxed mb-4">
              {noticia.summary}
            </p>
          )}

          <div className="flex flex-wrap gap-4 text-sm text-gray-400">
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
            <span className="flex items-center gap-1.5">
              <Building2 size={13} className="text-gold" />
              {noticia.lodge_name ?? "GOB-PI"}
            </span>
          </div>
        </div>
      </div>

      <section className="py-10 bg-white">
        <div className="max-w-3xl mx-auto px-4">
          {noticia.cover_url && (
            <img
              src={noticia.cover_url}
              alt={noticia.title}
              className="w-full rounded-xl mb-8 object-cover max-h-80"
            />
          )}

          {noticia.content ? (
            <div
              className="prose prose-lg max-w-none prose-headings:font-serif prose-headings:text-primary prose-a:text-gold mb-8"
              dangerouslySetInnerHTML={{
                __html: sanitizeContent(noticia.content),
              }}
            />
          ) : (
            <p className="text-gray-400 italic text-center py-10 mb-8">
              Sem conteúdo.
            </p>
          )}

          <PhotoGallery photos={photos} />

          {noticia.keywords?.length > 0 && (
            <div className="flex items-center gap-2 flex-wrap mt-6 mb-8">
              <Tag size={13} className="text-gold flex-shrink-0" />
              {noticia.keywords.map((kw) => (
                <span
                  key={kw}
                  className="text-xs bg-gray-100 px-3 py-1 rounded-full text-gray-600"
                >
                  {kw}
                </span>
              ))}
            </div>
          )}

          <div className="border-t border-gray-100 pt-8">
            <p className="text-sm font-semibold text-gray-500 mb-4">
              Ação de revisão
            </p>
            {noticia.instagram_publish && (
              <p className="text-sm text-primary bg-gold/10 border border-gold/30 rounded-lg px-4 py-2 mb-4">
                Ao publicar, esta notícia também vai para o Instagram do
                GOB-PI ({noticia.instagram_photo_keys.length}{" "}
                {noticia.instagram_photo_keys.length === 1 ? "foto" : "fotos"}).
                {noticia.instagram_caption && (
                  <span className="block mt-2 whitespace-pre-line text-gray-600">
                    {noticia.instagram_caption}
                  </span>
                )}
              </p>
            )}
            <ReviewActions
              news={noticia}
              photos={photos}
              isCommunicationSecretary={isCommunicationSecretary(session)}
            />
          </div>
        </div>
      </section>
    </>
  );
}
