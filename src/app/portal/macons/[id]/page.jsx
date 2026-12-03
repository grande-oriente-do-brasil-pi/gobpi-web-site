import { getServerSession } from "next-auth";
import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { authOptions } from "@/lib/auth";
import {
  membersRepository,
  lodgesRepository,
  gobPositionsRepository,
} from "infra/repository";
import { ArrowLeft } from "lucide-react";
import MemberForm from "@/components/portal/MemberForm";

export const metadata = { title: "Editar Membro" };

export default async function EditarMembroPage({ params }) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.gobPosition) redirect("/portal");

  const { id } = await params;

  const [member, allLodges, memberLodges, gobPositions] = await Promise.all([
    membersRepository.findByIdFull(id).catch(() => null),
    lodgesRepository.getAll().catch(() => []),
    membersRepository.getMemberLodges(id).catch(() => []),
    gobPositionsRepository.getGobPositions(id).catch(() => []),
  ]);

  if (!member) notFound();

  return (
    <>
      <div className="bg-gradient-to-br from-primary to-primary-dark py-12">
        <div className="max-w-5xl mx-auto px-4">
          <p className="text-gold text-xs font-semibold uppercase tracking-[0.2em] mb-2">
            Gestão
          </p>
          <h1 className="text-white font-serif text-3xl font-bold">
            Editar Membro
          </h1>
          <p className="text-gray-300 text-sm mt-1">
            CIM {member.id} — {member.name}
          </p>
        </div>
      </div>
      <section className="py-10 bg-white min-h-[60vh]">
        <div className="max-w-5xl mx-auto px-4">
          <Link
            href="/portal/macons"
            className="inline-flex items-center gap-2 text-sm text-gray-400 hover:text-primary transition-colors mb-8"
          >
            <ArrowLeft size={14} /> Voltar à lista
          </Link>
          <MemberForm
            member={member}
            allLodges={allLodges}
            memberLodges={memberLodges}
            gobPositions={gobPositions}
          />
        </div>
      </section>
    </>
  );
}
