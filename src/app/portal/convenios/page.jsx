import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { authOptions } from "@/lib/auth";
import { conveniosRepository } from "infra/repository";
import { ArrowLeft, Handshake, PlusCircle } from "lucide-react";
import ConveniosAdminFilter from "@/components/portal/ConveniosAdminFilter";

export const metadata = { title: "Convênios" };

export default async function ConveniosAdminPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.gobPosition) redirect("/portal");

  const convenios = await conveniosRepository.getAll().catch(() => []);

  return (
    <>
      <div className="bg-gradient-to-br from-primary to-primary-dark py-12">
        <div className="max-w-5xl mx-auto px-4">
          <p className="text-gold text-xs font-semibold uppercase tracking-[0.2em] mb-2">
            Gestão
          </p>
          <h1 className="text-white font-serif text-3xl font-bold">
            Convênios
          </h1>
        </div>
      </div>

      <section className="py-10 bg-white min-h-[60vh]">
        <div className="max-w-5xl mx-auto px-4">
          <div className="flex items-center justify-between mb-8">
            <Link
              href="/portal"
              className="flex items-center gap-2 text-sm text-gray-500 hover:text-primary transition-colors"
            >
              <ArrowLeft size={14} /> Voltar ao portal
            </Link>
            <Link
              href="/portal/convenios/novo"
              className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-xl text-sm font-semibold hover:bg-primary-dark transition-colors"
            >
              <PlusCircle size={15} /> Novo convênio
            </Link>
          </div>

          {convenios.length === 0 ? (
            <div className="text-center py-20 text-gray-300">
              <Handshake size={40} className="mx-auto mb-3 opacity-30" />
              <p className="text-sm text-gray-400">
                Nenhum convênio cadastrado.
              </p>
            </div>
          ) : (
            <ConveniosAdminFilter convenios={convenios} />
          )}
        </div>
      </section>
    </>
  );
}
