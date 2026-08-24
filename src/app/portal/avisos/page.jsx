import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { authOptions } from "@/lib/auth";
import { noticesRepository } from "infra/repository";
import { ArrowLeft, Megaphone, PlusCircle, Pencil } from "lucide-react";

export const metadata = { title: "Avisos" };

const STATUS_CLASS = {
  Desativado: "bg-gray-100 text-gray-500",
  Agendado: "bg-blue-100 text-blue-700",
  Ativo: "bg-green-100 text-green-700",
  Expirado: "bg-gray-100 text-gray-400",
};

function getStatus(notice) {
  if (!notice.is_active) return "Desativado";
  const today = new Date().toISOString().slice(0, 10);
  const starts = new Date(notice.starts_at).toISOString().slice(0, 10);
  const ends = new Date(notice.ends_at).toISOString().slice(0, 10);
  if (today < starts) return "Agendado";
  if (today > ends) return "Expirado";
  return "Ativo";
}

export default async function AvisosPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.gobPosition) redirect("/portal");

  const notices = await noticesRepository
    .getAll({ limit: 100 })
    .catch(() => []);

  return (
    <>
      <div className="bg-gradient-to-br from-primary to-primary-dark py-12">
        <div className="max-w-5xl mx-auto px-4">
          <p className="text-gold text-xs font-semibold uppercase tracking-[0.2em] mb-2">
            Gestão
          </p>
          <h1 className="text-white font-serif text-3xl font-bold">Avisos</h1>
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
              href="/portal/avisos/novo"
              className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-xl text-sm font-semibold hover:bg-primary-dark transition-colors"
            >
              <PlusCircle size={15} /> Novo aviso
            </Link>
          </div>

          {notices.length === 0 ? (
            <div className="text-center py-20 text-gray-300">
              <Megaphone size={40} className="mx-auto mb-3 opacity-30" />
              <p className="text-sm text-gray-400">Nenhum aviso cadastrado.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {notices.map((notice) => {
                const status = getStatus(notice);
                return (
                  <div
                    key={notice.id}
                    className="flex items-center gap-4 bg-white border border-gray-100 rounded-xl px-5 py-4 shadow-sm hover:shadow-md hover:border-gold/40 transition-all"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-primary text-sm leading-tight truncate">
                        {notice.title}
                      </p>
                      <p className="text-xs text-gray-400 mt-0.5">
                        {new Date(notice.starts_at).toLocaleDateString(
                          "pt-BR",
                        )}{" "}
                        até{" "}
                        {new Date(notice.ends_at).toLocaleDateString(
                          "pt-BR",
                        )}
                      </p>
                    </div>

                    <span
                      className={`text-xs font-semibold px-2.5 py-1 rounded-full flex-shrink-0 ${STATUS_CLASS[status]}`}
                    >
                      {status}
                    </span>

                    <Link
                      href={`/portal/avisos/${notice.id}`}
                      prefetch={false}
                      className="flex items-center gap-1.5 px-3 py-1.5 border border-gray-200 rounded-lg text-xs text-gray-500 hover:border-gold hover:text-gold transition-colors flex-shrink-0"
                    >
                      <Pencil size={12} /> Editar
                    </Link>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
