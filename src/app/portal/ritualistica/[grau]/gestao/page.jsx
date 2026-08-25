import { getServerSession } from "next-auth";
import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { authOptions } from "@/lib/auth";
import { getDegreeBySlug, getDegreeRank } from "@/lib/degrees";
import { RITE_OPTIONS } from "@/lib/rites";
import { listRitualisticaDocuments } from "@/lib/ritualistica";
import {
  uploadRitualisticaDocumentAction,
  deleteRitualisticaDocumentAction,
} from "@/app/actions/ritualistica";
import DocumentManager from "@/components/portal/DocumentManager";
import { Field, INPUT } from "@/components/portal/member-fields";

export async function generateMetadata({ params }) {
  const { grau } = await params;
  const degree = getDegreeBySlug(grau);
  return { title: degree ? `Gestão - ${degree.name}` : "Gestão Ritualística" };
}

export default async function GestaoGrauPage({ params }) {
  const session = await getServerSession(authOptions);

  const { grau } = await params;
  const degree = getDegreeBySlug(grau);
  if (!degree) notFound();

  // Gestão exige gobPosition e é hierárquica: o próprio grau e os anteriores.
  const canManage =
    !!session?.user?.gobPosition &&
    degree.rank <= getDegreeRank(session.user.degree);
  if (!canManage) redirect("/portal");

  const documents = await listRitualisticaDocuments(grau).catch(() => []);

  return (
    <>
      <div className="bg-gradient-to-br from-primary to-primary-dark py-12">
        <div className="max-w-5xl mx-auto px-4">
          <p className="text-gold text-xs font-semibold uppercase tracking-[0.2em] mb-2">
            Gestão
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

          <DocumentManager
            documents={documents}
            uploadAction={uploadRitualisticaDocumentAction.bind(null, grau)}
            deleteAction={deleteRitualisticaDocumentAction.bind(null, grau)}
            title={`Gestão de Documentos — ${degree.name}`}
            fields={
              <>
                <Field label="Rito" required>
                  <select name="rite" required defaultValue="" className={INPUT}>
                    <option value="" disabled>
                      Selecione...
                    </option>
                    {RITE_OPTIONS.map((rite) => (
                      <option key={rite.slug} value={rite.name}>
                        {rite.name}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label="Nome do arquivo" required>
                  <input
                    name="name"
                    type="text"
                    required
                    placeholder="Ex: Ritual de Iniciação"
                    className={INPUT}
                  />
                </Field>
              </>
            }
          />
        </div>
      </section>
    </>
  );
}
