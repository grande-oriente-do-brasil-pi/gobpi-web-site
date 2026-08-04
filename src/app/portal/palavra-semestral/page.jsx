import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { authOptions } from "@/lib/auth";
import { semiannualWordsRepository } from "infra/repository";
import { ArrowLeft, KeyRound, PlusCircle } from "lucide-react";
import DeleteWordButton from "@/components/portal/DeleteWordButton";

export const metadata = { title: "Palavra Semestral" };

export default async function PalavraSemestralPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.gobPosition) redirect("/portal");

  const words = await semiannualWordsRepository.getAll().catch(() => []);

  return (
    <>
      <div className="bg-gradient-to-br from-primary to-primary-dark py-12">
        <div className="max-w-5xl mx-auto px-4">
          <p className="text-gold text-xs font-semibold uppercase tracking-[0.2em] mb-2">
            Gestão
          </p>
          <h1 className="text-white font-serif text-3xl font-bold">
            Palavra Semestral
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
              href="/portal/palavra-semestral/nova"
              className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-xl text-sm font-semibold hover:bg-primary-dark transition-colors"
            >
              <PlusCircle size={15} /> Nova palavra
            </Link>
          </div>

          {words.length === 0 ? (
            <div className="text-center py-20 text-gray-300">
              <KeyRound size={40} className="mx-auto mb-3 opacity-30" />
              <p className="text-sm text-gray-400">
                Nenhuma palavra semestral cadastrada.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {words.map((word) => (
                <div
                  key={word.id}
                  className="flex items-center gap-4 bg-white border border-gray-100 rounded-xl px-5 py-4 shadow-sm hover:shadow-md hover:border-gold/40 transition-all"
                >
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-primary text-sm leading-tight font-mono tracking-widest">
                      {word.word_prefix}••••{word.word_suffix}
                    </p>
                    <p className="text-xs text-gray-400 mt-0.5">
                      Semestre {word.semester}
                    </p>
                  </div>

                  <DeleteWordButton wordId={word.id} />
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
