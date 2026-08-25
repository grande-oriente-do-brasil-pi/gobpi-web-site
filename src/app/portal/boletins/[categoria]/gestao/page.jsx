import { getServerSession } from "next-auth";
import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { authOptions } from "@/lib/auth";
import { getBoletimCategoryBySlug } from "@/lib/boletimCategories";
import { listBoletins } from "@/lib/boletins";
import {
  uploadBoletimAction,
  deleteBoletimAction,
} from "@/app/actions/boletins";
import DocumentManager from "@/components/portal/DocumentManager";
import BoletimFields from "@/components/portal/BoletimFields";

export async function generateMetadata({ params }) {
  const { categoria } = await params;
  const cat = getBoletimCategoryBySlug(categoria);
  return { title: cat ? `Gestão de Boletins — ${cat.name}` : "Gestão de Boletins" };
}

export default async function GestaoBoletinsPage({ params }) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.gobPosition) redirect("/portal");

  const { categoria } = await params;
  const cat = getBoletimCategoryBySlug(categoria);
  if (!cat) notFound();

  const documents = await listBoletins(categoria).catch(() => []);

  return (
    <>
      <div className="bg-gradient-to-br from-primary to-primary-dark py-12">
        <div className="max-w-5xl mx-auto px-4">
          <p className="text-gold text-xs font-semibold uppercase tracking-[0.2em] mb-2">
            Gestão
          </p>
          <h1 className="text-white font-serif text-3xl font-bold">
            Boletins — {cat.name}
          </h1>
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

          <DocumentManager
            documents={documents}
            uploadAction={uploadBoletimAction.bind(null, categoria)}
            deleteAction={deleteBoletimAction.bind(null, categoria)}
            title={`Gestão de Boletins — ${cat.name}`}
            fields={<BoletimFields />}
          />
        </div>
      </section>
    </>
  );
}
