import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { authOptions } from "@/lib/auth";
import { membersRepository } from "infra/repository";
import { ArrowLeft } from "lucide-react";
import AccountForm from "@/components/portal/AccountForm";

export const metadata = { title: "Minha Conta" };

export default async function MinhaContaPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.cim) redirect("/login");

  const [member, lodges] = await Promise.all([
    membersRepository.findByIdFull(session.user.cim).catch(() => null),
    membersRepository.getMemberLodges(session.user.cim).catch(() => []),
  ]);
  if (!member) redirect("/portal");

  return (
    <>
      <div className="bg-gradient-to-br from-primary to-primary-dark py-12">
        <div className="max-w-5xl mx-auto px-4">
          <p className="text-gold text-xs font-semibold uppercase tracking-[0.2em] mb-2">
            Conta
          </p>
          <h1 className="text-white font-serif text-3xl font-bold">Minha Conta</h1>
          <p className="text-gray-300 text-sm mt-1">CIM {member.id} — {member.name}</p>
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
          <AccountForm member={member} lodges={lodges} gobPosition={session.user.gobPosition ?? null} />
        </div>
      </section>
    </>
  );
}
