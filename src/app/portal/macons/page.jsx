import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { authOptions } from "@/lib/auth";
import { membersRepository } from "infra/repository";
import { ArrowLeft, UserPlus, Pencil, Users } from "lucide-react";

export const metadata = { title: "Maçons" };

const DEGREE_BADGE = {
  Mestre: "bg-primary/10 text-primary",
  Companheiro: "bg-blue-50 text-blue-700",
  Aprendiz: "bg-gray-100 text-gray-600",
};

export default async function MaconsPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.gobPosition) redirect("/portal");

  const members = await membersRepository.getAll().catch(() => []);

  return (
    <>
      <div className="bg-gradient-to-br from-primary to-primary-dark py-12">
        <div className="max-w-5xl mx-auto px-4">
          <p className="text-gold text-xs font-semibold uppercase tracking-[0.2em] mb-2">
            Gestão
          </p>
          <h1 className="text-white font-serif text-3xl font-bold">Maçons</h1>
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
              href="/portal/macons/novo"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary text-white rounded-xl text-sm font-semibold hover:bg-primary-dark transition-colors"
            >
              <UserPlus size={15} />
              Novo Membro
            </Link>
          </div>

          {members.length === 0 ? (
            <div className="text-center py-20 text-gray-400">
              <Users size={40} className="mx-auto mb-3 opacity-30" />
              <p>Nenhum membro cadastrado.</p>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-gray-100 shadow-sm">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500 border-b border-gray-100">
                  <tr>
                    <th className="px-5 py-3 text-left">CIM</th>
                    <th className="px-5 py-3 text-left">Nome</th>
                    <th className="px-5 py-3 text-left">Grau</th>
                    <th className="px-5 py-3 text-left">Status</th>
                    <th className="px-5 py-3 text-left">E-mail</th>
                    <th className="px-5 py-3 text-left">Telefone</th>
                    <th className="px-5 py-3 text-left">Lojas</th>
                    <th className="px-5 py-3 text-left">Cargo GOB-PI</th>
                    <th className="px-5 py-3" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {members.map((m) => (
                    <tr
                      key={m.id}
                      className="hover:bg-gray-50 transition-colors"
                    >
                      <td className="px-5 py-3 font-mono text-gray-500">
                        {m.id}
                      </td>
                      <td className="px-5 py-3 font-medium text-primary">
                        {m.name}
                      </td>
                      <td className="px-5 py-3">
                        <span
                          className={`px-2 py-0.5 rounded-full text-xs font-semibold ${DEGREE_BADGE[m.degree] ?? "bg-gray-100 text-gray-600"}`}
                        >
                          {m.degree}
                        </span>
                      </td>
                      <td className="px-5 py-3">
                        <span
                          className={`px-2 py-0.5 rounded-full text-xs font-semibold ${m.status === "active" ? "bg-green-50 text-green-700" : "bg-red-50 text-red-600"}`}
                        >
                          {m.status === "active" ? "Ativo" : "Inativo"}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-gray-500">
                        {m.email ?? "—"}
                      </td>
                      <td className="px-5 py-3 text-gray-500">
                        {m.telephone_number ?? "—"}
                      </td>
                      <td className="px-5 py-3">
                        {m.lodges?.length > 0 ? (
                          <div className="flex flex-col gap-1">
                            {m.lodges.map((l) => (
                              <span
                                key={l.id}
                                className="text-xs text-gray-600"
                              >
                                {l.is_primary && (
                                  <span className="text-gold font-bold mr-1">
                                    ★
                                  </span>
                                )}
                                {l.name}
                                {l.position && (
                                  <span className="text-gray-400 ml-1">
                                    ({l.position})
                                  </span>
                                )}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <span className="text-gray-400">—</span>
                        )}
                      </td>
                      <td className="px-5 py-3 text-xs text-gray-600">
                        {m.gob_position ?? (
                          <span className="text-gray-400">—</span>
                        )}
                      </td>
                      <td className="px-5 py-3">
                        <Link
                          href={`/portal/macons/${m.id}`}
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
