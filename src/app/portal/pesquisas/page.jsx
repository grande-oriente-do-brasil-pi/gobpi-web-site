import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { authOptions } from "@/lib/auth";
import { isCommunicationSecretary } from "@/lib/authz";
import { formsRepository } from "infra/repository";
import FormResults from "@/components/portal/pesquisas/FormResults";

export const metadata = { title: "Resultados das Pesquisas" };

export default async function PesquisasPage({ searchParams }) {
  const session = await getServerSession(authOptions);
  // Restrito ao Secretário de Comunicação e Informática.
  if (!isCommunicationSecretary(session)) redirect("/portal");

  const { form: formId } = await searchParams;
  const forms = await formsRepository.getAllWithResponseCount().catch(() => []);
  const selectedId = forms.some((f) => f.id === formId) ? formId : forms[0]?.id;

  const [form, responses] = selectedId
    ? await Promise.all([
        formsRepository.findById(selectedId),
        formsRepository.getResponses(selectedId),
      ]).catch(() => [null, []])
    : [null, []];

  return (
    <>
      <div className="bg-gradient-to-br from-primary to-primary-dark py-12">
        <div className="max-w-7xl mx-auto px-4">
          <p className="text-gold text-xs font-semibold uppercase tracking-[0.2em] mb-2">Gestão</p>
          <h1 className="text-white font-serif text-3xl font-bold">Resultados das Pesquisas</h1>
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

          {forms.length > 1 && (
            <div className="flex flex-wrap gap-2 mb-8">
              {forms.map((f) => (
                <Link
                  key={f.id}
                  href={`/portal/pesquisas?form=${f.id}`}
                  className={`px-3 py-1.5 rounded-lg text-sm border transition-colors ${
                    f.id === selectedId
                      ? "bg-primary text-white border-primary font-semibold"
                      : "border-gray-200 text-gray-600 hover:border-primary hover:text-primary"
                  }`}
                >
                  {f.name}
                  {f.is_active && " (ativa)"} · {f.response_count}
                </Link>
              ))}
            </div>
          )}

          {form ? (
            <FormResults form={form} responses={responses} />
          ) : (
            <p className="text-center py-20 text-sm text-gray-400">
              Nenhuma pesquisa cadastrada.
            </p>
          )}
        </div>
      </section>
    </>
  );
}
