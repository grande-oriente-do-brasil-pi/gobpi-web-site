import { getServerSession } from "next-auth";
import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { authOptions } from "@/lib/auth";
import { noticesRepository } from "infra/repository";
import { ArrowLeft } from "lucide-react";
import NoticeForm from "@/components/portal/NoticeForm";

export const metadata = { title: "Editar Aviso" };

export default async function EditarAvisoPage({ params }) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.gobPosition) redirect("/portal");

  const { id } = await params;
  const notice = await noticesRepository.getById(id).catch(() => null);
  if (!notice) notFound();

  return (
    <>
      <div className="bg-gradient-to-br from-primary to-primary-dark py-12">
        <div className="max-w-5xl mx-auto px-4">
          <p className="text-gold text-xs font-semibold uppercase tracking-[0.2em] mb-2">
            Avisos
          </p>
          <h1 className="text-white font-serif text-3xl font-bold">
            Editar Aviso
          </h1>
        </div>
      </div>

      <section className="py-10 bg-white min-h-[60vh]">
        <div className="max-w-5xl mx-auto px-4">
          <Link
            href="/portal/avisos"
            className="flex items-center gap-2 text-sm text-gray-500 hover:text-primary transition-colors mb-8"
          >
            <ArrowLeft size={14} /> Voltar aos avisos
          </Link>
          <NoticeForm notice={notice} />
        </div>
      </section>
    </>
  );
}
