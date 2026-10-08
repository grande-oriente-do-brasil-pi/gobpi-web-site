import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { authOptions } from "@/lib/auth";
import { membersRepository, lodgesRepository, memberLodgesRepository } from "infra/repository";
import { ArrowLeft } from "lucide-react";
import AnalisesDashboard from "@/components/portal/analises/AnalisesDashboard";

export const metadata = { title: "Análises de Maçons" };

export default async function AnalisesMaconsPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.gobPosition) redirect("/portal");

  const [members, lodges, history] = await Promise.all([
    membersRepository.getAll().catch(() => []),
    lodgesRepository.getAll().catch(() => []),
    memberLodgesRepository.getAllHistory().catch(() => []),
  ]);

  return (
    <>
      <div className="bg-gradient-to-br from-primary to-primary-dark py-12">
        <div className="max-w-7xl mx-auto px-4">
          <p className="text-gold text-xs font-semibold uppercase tracking-[0.2em] mb-2">Gestão</p>
          <h1 className="text-white font-serif text-3xl font-bold">Análises de Maçons</h1>
        </div>
      </div>

      <section className="py-10 bg-white min-h-[60vh]">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between mb-8">
            <Link
              href="/portal/macons"
              className="inline-flex items-center gap-2 text-sm text-gray-400 hover:text-primary transition-colors"
            >
              <ArrowLeft size={14} /> Voltar aos maçons
            </Link>
          </div>

          <AnalisesDashboard members={members} lodges={lodges} history={history} />
        </div>
      </section>
    </>
  );
}
