import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { authOptions } from "@/lib/auth";
import { listDocumentosAdm } from "@/lib/documentosAdm";
import {
  uploadDocumentoAdmAction,
  deleteDocumentoAdmAction,
} from "@/app/actions/documentos-adm";
import DocumentManager from "@/components/portal/DocumentManager";
import { Field, INPUT } from "@/components/portal/member-fields";

export const metadata = { title: "Gestão de Documentos Administrativos" };

export default async function GestaoDocumentosAdmPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.gobPosition) redirect("/portal");

  const documents = await listDocumentosAdm().catch(() => []);

  return (
    <>
      <div className="bg-gradient-to-br from-primary to-primary-dark py-12">
        <div className="max-w-5xl mx-auto px-4">
          <p className="text-gold text-xs font-semibold uppercase tracking-[0.2em] mb-2">
            Gestão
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

          <DocumentManager
            documents={documents}
            uploadAction={uploadDocumentoAdmAction}
            deleteAction={deleteDocumentoAdmAction}
            title="Gestão de Documentos Administrativos"
            accept=".doc,.docx,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            fileTypeLabel="Word"
            fields={
              <Field label="Nome do arquivo" required>
                <input
                  name="name"
                  type="text"
                  required
                  placeholder="Ex: Regimento Interno"
                  className={INPUT}
                />
              </Field>
            }
          />
        </div>
      </section>
    </>
  );
}
