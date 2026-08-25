import { getServerSession } from "next-auth";
import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { authOptions } from "@/lib/auth";
import { getBoletimCategoryBySlug } from "@/lib/boletimCategories";
import { listBoletins } from "@/lib/boletins";
import { getBoletimDownloadUrlAction } from "@/app/actions/boletins";
import DocumentSearchList from "@/components/portal/DocumentSearchList";

export async function generateMetadata({ params }) {
  const { categoria } = await params;
  const cat = getBoletimCategoryBySlug(categoria);
  return { title: cat ? `Boletins — ${cat.name}` : "Boletins" };
}

export default async function BoletinsCategoriaPage({ params }) {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login");

  const { categoria } = await params;
  const cat = getBoletimCategoryBySlug(categoria);
  if (!cat) notFound();

  let documents = [];
  let erro = null;
  try {
    documents = await listBoletins(categoria);
  } catch {
    erro = "Não foi possível carregar os boletins. Tente novamente mais tarde.";
  }

  return (
    <>
      <div className="bg-gradient-to-br from-primary to-primary-dark py-12">
        <div className="max-w-5xl mx-auto px-4">
          <p className="text-gold text-xs font-semibold uppercase tracking-[0.2em] mb-2">
            Boletins
          </p>
          <h1 className="text-white font-serif text-3xl font-bold">{cat.name}</h1>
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

          {erro ? (
            <div className="bg-red-50 border border-red-200 rounded-xl px-6 py-4 text-red-600 text-sm">
              {erro}
            </div>
          ) : (
            <DocumentSearchList
              documents={documents}
              getDownloadUrlAction={getBoletimDownloadUrlAction.bind(null, categoria)}
              emptyMessage="Nenhum boletim publicado ainda."
            />
          )}
        </div>
      </section>
    </>
  );
}
