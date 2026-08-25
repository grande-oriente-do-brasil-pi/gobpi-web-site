import { getServerSession } from "next-auth";
import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { authOptions } from "@/lib/auth";
import { getDegreeBySlug, getDegreeRank } from "@/lib/degrees";
import { RITE_OPTIONS } from "@/lib/rites";
import { listRitualisticaDocuments } from "@/lib/ritualistica";
import { getRitualisticaDownloadUrlAction } from "@/app/actions/ritualistica";
import DocumentSearchList from "@/components/portal/DocumentSearchList";

export async function generateMetadata({ params }) {
  const { grau } = await params;
  const degree = getDegreeBySlug(grau);
  return { title: degree ? degree.name : "Direcionamentos Ritualísticos" };
}

export default async function GrauDocumentosPage({ params }) {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login");

  const { grau } = await params;
  const degree = getDegreeBySlug(grau);
  if (!degree) notFound();

  // Hierárquico: quem está num grau enxerga os graus anteriores também.
  const memberRank = getDegreeRank(session.user.degree);
  if (degree.rank > memberRank) redirect("/portal");

  let documents = [];
  let erro = null;
  try {
    documents = await listRitualisticaDocuments(grau);
  } catch {
    erro =
      "Não foi possível carregar os documentos. Tente novamente mais tarde.";
  }

  return (
    <>
      <div className="bg-gradient-to-br from-primary to-primary-dark py-12">
        <div className="max-w-5xl mx-auto px-4">
          <p className="text-gold text-xs font-semibold uppercase tracking-[0.2em] mb-2">
            Direcionamentos Ritualísticos
          </p>
          <h1 className="text-white font-serif text-3xl font-bold">
            {degree.name}
          </h1>
        </div>
      </div>

      <section className="py-10 bg-white min-h-[60vh]">
        <div className="max-w-5xl mx-auto px-4">
          <Link
            href="/portal"
            className="inline-flex items-center gap-2 text-sm text-gray-400 hover:text-primary transition-colors mb-8"
          >
            <ArrowLeft size={14} /> Voltar ao portal
          </Link>

          {erro ? (
            <div className="bg-red-50 border border-red-200 rounded-xl px-6 py-4 text-red-600 text-sm">
              {erro}
            </div>
          ) : (
            <DocumentSearchList
              documents={documents}
              getDownloadUrlAction={getRitualisticaDownloadUrlAction.bind(null, grau)}
              filterOptions={RITE_OPTIONS}
              emptyMessage="Nenhum documento disponível para este grau."
            />
          )}
        </div>
      </section>
    </>
  );
}
