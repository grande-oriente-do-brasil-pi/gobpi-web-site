import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { authOptions } from "@/lib/auth";
import { membersRepository } from "infra/repository";
import { ArrowLeft, UserPlus, Users } from "lucide-react";
import MaconsFilter from "@/components/portal/MaconsFilter";

export const metadata = { title: "Maçons" };


export default async function MaconsPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.gobPosition) redirect("/portal");

  const members = await membersRepository.getAll().catch(() => []);

  return (
    <>
      <div className="bg-gradient-to-br from-primary to-primary-dark py-12">
        <div className="max-w-7xl mx-auto px-4">
          <p className="text-gold text-xs font-semibold uppercase tracking-[0.2em] mb-2">
            Gestão
          </p>
          <h1 className="text-white font-serif text-3xl font-bold">Maçons</h1>
        </div>
      </div>

      <section className="py-10 bg-white min-h-[60vh]">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between mb-8">
            <Link
              href="/portal"
              className="inline-flex items-center gap-2 text-sm text-gray-400 hover:text-primary transition-colors"
            >
              <ArrowLeft size={14} /> Voltar ao portal
            </Link>
            <Link
              href="/portal/macons/novo"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary text-white rounded-xl text-sm font-semibold hover:bg-primary-dark transition-colors"
            >
              <UserPlus size={15} />
              Novo Membro
            </Link>
          </div>

          {members.length === 0 ? (
            <div className="text-center py-20 text-gray-400">
              <Users size={40} className="mx-auto mb-3 opacity-30" />
              <p>Nenhum membro cadastrado.</p>
            </div>
          ) : (
            <MaconsFilter members={members} />
          )}
        </div>
      </section>
    </>
  );
}
