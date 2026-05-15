import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { authOptions } from "@/lib/auth";
import { lodgesRepository } from "infra/repository";
import { ArrowLeft } from "lucide-react";
import MemberForm from "@/components/portal/MemberForm";

export const metadata = { title: "Novo Membro" };

export default async function NovoMembroPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.gobPosition) redirect("/portal");

  const allLodges = await lodgesRepository.getAll().catch(() => []);

  return (
    <>
      <div className="bg-gradient-to-br from-primary to-primary-dark py-12">
        <div className="max-w-5xl mx-auto px-4">
          <p className="text-gold text-xs font-semibold uppercase tracking-[0.2em] mb-2">Gestão</p>
          <h1 className="text-white font-serif text-3xl font-bold">Novo Membro</h1>
        </div>
      </div>
      <section className="py-10 bg-white min-h-[60vh]">
        <div className="max-w-5xl mx-auto px-4">
          <Link href="/portal/macons" className="inline-flex items-center gap-2 text-sm text-gray-400 hover:text-primary transition-colors mb-8">
            <ArrowLeft size={14} /> Voltar à lista
          </Link>
          <MemberForm allLodges={allLodges} />
        </div>
      </section>
    </>
  );
}
