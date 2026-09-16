import { getServerSession } from "next-auth";
import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { authOptions } from "@/lib/auth";
import { conveniosRepository } from "infra/repository";
import { ArrowLeft } from "lucide-react";
import ConvenioForm from "@/components/portal/ConvenioForm";

export const metadata = { title: "Editar Convênio" };

export default async function EditarConvenioPage({ params }) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.gobPosition) redirect("/portal");

  const { id } = await params;
  const convenio = await conveniosRepository
    .findByIdWithAddresses(id)
    .catch(() => null);
  if (!convenio) notFound();

  return (
    <>
      <div className="bg-gradient-to-br from-primary to-primary-dark py-12">
        <div className="max-w-5xl mx-auto px-4">
          <p className="text-gold text-xs font-semibold uppercase tracking-[0.2em] mb-2">
            Convênios
          </p>
          <h1 className="text-white font-serif text-3xl font-bold">
            Editar Convênio
          </h1>
        </div>
      </div>

      <section className="py-10 bg-white min-h-[60vh]">
        <div className="max-w-5xl mx-auto px-4">
          <Link
            href="/portal/convenios"
            className="flex items-center gap-2 text-sm text-gray-500 hover:text-primary transition-colors mb-8"
          >
            <ArrowLeft size={14} /> Voltar aos convênios
          </Link>
          <ConvenioForm convenio={convenio} />
        </div>
      </section>
    </>
  );
}
