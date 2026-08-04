import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { authOptions } from "@/lib/auth";
import { ArrowLeft } from "lucide-react";
import SemiannualWordForm from "@/components/portal/SemiannualWordForm";

export const metadata = { title: "Nova Palavra Semestral" };

export default async function NovaPalavraSemestralPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.gobPosition) redirect("/portal");

  return (
    <>
      <div className="bg-gradient-to-br from-primary to-primary-dark py-12">
        <div className="max-w-5xl mx-auto px-4">
          <p className="text-gold text-xs font-semibold uppercase tracking-[0.2em] mb-2">
            Palavra Semestral
          </p>
          <h1 className="text-white font-serif text-3xl font-bold">
            Nova Palavra Semestral
          </h1>
        </div>
      </div>

      <section className="py-10 bg-white min-h-[60vh]">
        <div className="max-w-5xl mx-auto px-4">
          <Link
            href="/portal/palavra-semestral"
            className="flex items-center gap-2 text-sm text-gray-500 hover:text-primary transition-colors mb-8"
          >
            <ArrowLeft size={14} /> Voltar às palavras semestrais
          </Link>
          <SemiannualWordForm />
        </div>
      </section>
    </>
  );
}
