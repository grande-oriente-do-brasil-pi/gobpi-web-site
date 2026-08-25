import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { authOptions } from "@/lib/auth";
import { listDocumentosAdm } from "@/lib/documentosAdm";
import { getDocumentoAdmDownloadUrlAction } from "@/app/actions/documentos-adm";
import DocumentSearchList from "@/components/portal/DocumentSearchList";

export const metadata = { title: "Documentos Administrativos" };

export default async function DocumentosAdmPage() {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login");

  let documents = [];
  let erro = null;
  try {
    documents = await listDocumentosAdm();
  } catch {
    erro = "Não foi possível carregar os documentos. Tente novamente mais tarde.";
  }

  return (
    <>
      <div className="bg-gradient-to-br from-primary to-primary-dark py-12">
        <div className="max-w-5xl mx-auto px-4">
          <p className="text-gold text-xs font-semibold uppercase tracking-[0.2em] mb-2">
            Documentos
          </p>
          <h1 className="text-white font-serif text-3xl font-bold">
            Documentos Administrativos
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
              getDownloadUrlAction={getDocumentoAdmDownloadUrlAction}
              emptyMessage="Nenhum documento administrativo disponível."
            />
          )}
        </div>
      </section>
    </>
  );
}
