import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { authOptions } from "@/lib/auth";
import { newsRepository } from "infra/repository";
import { ArrowLeft, FileText, Building2, Calendar, ChevronRight } from "lucide-react";

export const metadata = { title: "Revisar Publicações" };

export default async function RevisaoPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.gobPosition) redirect("/portal");

  const drafts = await newsRepository.getDrafts().catch(() => []);

  return (
    <>
      <div className="bg-gradient-to-br from-primary to-primary-dark py-12 text-center">
        <div className="max-w-4xl mx-auto px-4">
          <p className="text-gold text-xs font-semibold uppercase tracking-[0.2em] mb-2">
            Moderação
          </p>
          <h1 className="text-white font-serif text-3xl font-bold">
            Revisar Publicações
          </h1>
        </div>
      </div>

      <section className="py-10 bg-white min-h-[60vh]">
        <div className="max-w-4xl mx-auto px-4">
          <Link
            href="/portal"
            className="inline-flex items-center gap-2 text-sm text-gray-400 hover:text-primary transition-colors mb-8"
          >
            <ArrowLeft size={14} /> Voltar ao portal
          </Link>

          {drafts.length === 0 ? (
            <div className="text-center py-20 text-gray-400">
              <FileText size={40} className="mx-auto mb-3 opacity-30" />
              <p>Nenhuma publicação aguardando revisão.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {drafts.map((n) => (
                <Link
                  key={n.id}
                  href={`/portal/revisao/${n.id}`}
                  prefetch={false}
                  className="flex items-center gap-4 bg-white border border-gray-100 rounded-xl px-5 py-4 shadow-sm hover:shadow-md hover:border-gold transition-all group"
                >
                  {n.cover_url ? (
                    <img
                      src={n.cover_url}
                      alt={n.title}
                      className="w-14 h-14 object-cover rounded-lg flex-shrink-0"
                    />
                  ) : (
                    <div className="w-14 h-14 bg-primary/5 rounded-lg flex items-center justify-center flex-shrink-0">
                      <FileText size={20} className="text-gold opacity-50" />
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-primary text-sm leading-snug group-hover:text-gold transition-colors truncate">
                      {n.title}
                    </p>
                    <div className="flex items-center gap-3 mt-1 flex-wrap">
                      {n.lodge_name ? (
                        <span className="flex items-center gap-1 text-xs text-gray-400">
                          <Building2 size={11} /> {n.lodge_name}
                        </span>
                      ) : (
                        <span className="flex items-center gap-1 text-xs text-gray-400">
                          <Building2 size={11} /> GOB-PI
                        </span>
                      )}
                      {n.published_at && (
                        <span className="flex items-center gap-1 text-xs text-gray-400">
                          <Calendar size={11} />
                          {new Date(n.published_at).toLocaleDateString("pt-BR", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          })}
                        </span>
                      )}
                      {n.category && (
                        <span className="text-xs bg-gold/10 text-gold px-2 py-0.5 rounded-full">
                          {n.category}
                        </span>
                      )}
                    </div>
                  </div>
                  <ChevronRight
                    size={16}
                    className="text-gray-300 group-hover:text-gold transition-colors flex-shrink-0"
                  />
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
