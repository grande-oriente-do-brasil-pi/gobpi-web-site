import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { authOptions } from "@/lib/auth";
import { lodgesRepository } from "infra/repository";
import { ArrowLeft, Building2, PlusCircle } from "lucide-react";
import LojasFilter from "@/components/portal/LojasFilter";

export const metadata = { title: "Lojas" };

export default async function LojasPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.gobPosition) redirect("/portal");

  const lodges = await lodgesRepository.getAll().catch(() => []);

  return (
    <>
      <div className="bg-gradient-to-br from-primary to-primary-dark py-12">
        <div className="max-w-5xl mx-auto px-4">
          <p className="text-gold text-xs font-semibold uppercase tracking-[0.2em] mb-2">Gestão</p>
          <h1 className="text-white font-serif text-3xl font-bold">Lojas</h1>
        </div>
      </div>

      <section className="py-10 bg-white min-h-[60vh]">
        <div className="max-w-5xl mx-auto px-4">
          <div className="flex items-center justify-between mb-8">
            <Link
              href="/portal"
              className="inline-flex items-center gap-2 text-sm text-gray-400 hover:text-primary transition-colors"
            >
              <ArrowLeft size={14} /> Voltar ao portal
            </Link>
            <Link
              href="/portal/lojas/novo"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary text-white rounded-xl text-sm font-semibold hover:bg-primary-dark transition-colors"
            >
              <PlusCircle size={15} />
              Nova Loja
            </Link>
          </div>

          {lodges.length === 0 ? (
            <div className="text-center py-20 text-gray-400">
              <Building2 size={40} className="mx-auto mb-3 opacity-30" />
              <p>Nenhuma loja cadastrada.</p>
            </div>
          ) : (
            <LojasFilter lodges={lodges} />
          )}
        </div>
      </section>
    </>
  );
}
