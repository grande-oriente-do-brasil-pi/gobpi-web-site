import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { authOptions } from "@/lib/auth";
import { lodgesRepository } from "infra/repository";
import { ArrowLeft, Building2, PlusCircle, Pencil } from "lucide-react";

export const metadata = { title: "Lojas" };

export default async function LojasPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.gobPosition) redirect("/portal");

  const lodges = await lodgesRepository.getAll().catch(() => []);

  return (
    <>
      <div className="bg-gradient-to-br from-primary to-primary-dark py-12">
        <div className="max-w-5xl mx-auto px-4">
          <p className="text-gold text-xs font-semibold uppercase tracking-[0.2em] mb-2">Gestão</p>
          <h1 className="text-white font-serif text-3xl font-bold">Lojas</h1>
        </div>
      </div>

      <section className="py-10 bg-white min-h-[60vh]">
        <div className="max-w-5xl mx-auto px-4">
          <div className="flex items-center justify-between mb-8">
            <Link
              href="/portal"
              className="inline-flex items-center gap-2 text-sm text-gray-400 hover:text-primary transition-colors"
            >
              <ArrowLeft size={14} /> Voltar ao portal
            </Link>
            <Link
              href="/portal/lojas/novo"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary text-white rounded-xl text-sm font-semibold hover:bg-primary-dark transition-colors"
            >
              <PlusCircle size={15} />
              Nova Loja
            </Link>
          </div>

          {lodges.length === 0 ? (
            <div className="text-center py-20 text-gray-400">
              <Building2 size={40} className="mx-auto mb-3 opacity-30" />
              <p>Nenhuma loja cadastrada.</p>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-gray-100 shadow-sm">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500 border-b border-gray-100">
                  <tr>
                    <th className="px-5 py-3 text-left">ID</th>
                    <th className="px-5 py-3 text-left">Nome</th>
                    <th className="px-5 py-3 text-left">Rito</th>
                    <th className="px-5 py-3 text-left">Status</th>
                    <th className="px-5 py-3 text-left">Cidade</th>
                    <th className="px-5 py-3 text-left">Estado</th>
                    <th className="px-5 py-3 text-left">Dia / Freq.</th>
                    <th className="px-5 py-3" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {lodges.map((l) => (
                    <tr key={l.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-5 py-3 font-mono text-gray-500">{l.id}</td>
                      <td className="px-5 py-3 font-medium text-primary">{l.name}</td>
                      <td className="px-5 py-3 text-gray-600">{l.rite}</td>
                      <td className="px-5 py-3">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${l.status === "active" ? "bg-green-50 text-green-700" : "bg-red-50 text-red-600"}`}>
                          {l.status === "active" ? "Ativa" : "Inativa"}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-gray-500">{l.city ?? "—"}</td>
                      <td className="px-5 py-3 text-gray-500">{l.state ?? "—"}</td>
                      <td className="px-5 py-3 text-xs text-gray-500">
                        {l.meeting_day ?? "—"}
                        {l.meeting_frequency && <span className="text-gray-400 ml-1">/ {l.meeting_frequency}</span>}
                      </td>
                      <td className="px-5 py-3">
                        <Link
                          href={`/portal/lojas/${l.id}`}
                          className="inline-flex items-center gap-1 text-xs text-gold hover:text-gold-dark font-semibold transition-colors"
                        >
                          <Pencil size={12} /> Editar
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
