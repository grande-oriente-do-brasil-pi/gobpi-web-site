import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { FileText, Download, Calendar, LogOut, PenLine } from "lucide-react";
import { listBoletins } from "@/lib/boletins";
import NewsForm from "@/components/portal/NewsForm";
import { membersRepository } from "../../../infra/repository";

export const metadata = {
  title: "Portal do Irmão",
  description: "Área restrita — Boletins do Grande Oriente do Brasil - Piauí.",
};

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default async function PortalPage() {
  const cookieStore = await cookies();
  const raw = cookieStore.get("member_session")?.value;

  if (!raw) redirect("/login");

  let session;
  try {
    session = JSON.parse(raw);
  } catch {
    redirect("/login");
  }

  let boletins = [];
  let erro = null;
  let memberLodges = [];

  try {
    boletins = await listBoletins();
  } catch {
    erro = "Não foi possível carregar os boletins. Tente novamente mais tarde.";
  }

  try {
    console.log("Buscando lodges para o membro:", session.cim);
    memberLodges = await membersRepository.getMemberLodges(session.cim);
    console.log("Lodges do membro:", memberLodges);
  } catch {
    // ignora silenciosamente
  }

  return (
    <>
      <div className="bg-gradient-to-br from-primary to-primary-dark py-16 text-center relative overflow-hidden">
        <div className="absolute inset-0 opacity-5">
          <div
            className="w-full h-full"
            style={{
              backgroundImage: `repeating-linear-gradient(
                45deg, transparent, transparent 40px,
                rgba(197,151,58,0.5) 40px, rgba(197,151,58,0.5) 41px
              )`,
            }}
          />
        </div>
        <div className="relative max-w-3xl mx-auto px-4">
          <p className="text-gold text-sm font-semibold uppercase tracking-[0.2em] mb-2">
            Área restrita
          </p>
          <h1 className="text-white font-serif text-4xl font-bold mb-2">
            Portal do Irmão
          </h1>
          <p className="text-gray-300 text-base">
            Bem-vindo, {session.name?.split(" ")[0]}.
          </p>
        </div>
      </div>

      <section className="py-14 bg-white min-h-[60vh]">
        <div className="max-w-4xl mx-auto px-4">
          <div className="flex items-center justify-end mb-10">
            <form action="/api/logout" method="POST">
              <button
                type="submit"
                className="flex items-center gap-2 text-sm text-gray-400 hover:text-primary transition-colors"
              >
                <LogOut size={14} /> Sair
              </button>
            </form>
          </div>

          {(session.position || session.gob_position) && (
            <div className="mb-12">
              <div className="flex items-center gap-2 mb-1">
                <PenLine size={16} className="text-gold" />
                <p className="text-gold text-xs font-semibold uppercase tracking-[0.2em]">
                  Conteúdo
                </p>
              </div>
              <h2 className="section-title">Publicações</h2>
              <div className="section-divider mb-6" />
              <NewsForm
                memberLodges={memberLodges}
                hasGobPosition={!!session.gob_position}
              />
            </div>
          )}

          <div>
            <p className="text-gold text-xs font-semibold uppercase tracking-[0.2em] mb-1">
              Documentos
            </p>
            <h2 className="section-title">Boletins</h2>
            <div className="section-divider" />
          </div>

          {erro ? (
            <div className="bg-red-50 border border-red-200 rounded-xl px-6 py-4 text-red-600 text-sm">
              {erro}
            </div>
          ) : boletins.length === 0 ? (
            <div className="text-center py-16 text-gray-400">
              <FileText size={40} className="mx-auto mb-3 opacity-30" />
              <p>Nenhum boletim publicado ainda.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {boletins.map((b) => (
                <a
                  key={b.key}
                  href={b.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-4 bg-white border border-gray-100 rounded-xl px-5 py-4 shadow-sm hover:shadow-md hover:border-gold transition-all group"
                >
                  <div className="w-10 h-10 bg-primary/5 rounded-lg flex items-center justify-center flex-shrink-0 group-hover:bg-gold/10 transition-colors">
                    <FileText size={18} className="text-gold" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-primary text-sm leading-snug group-hover:text-gold transition-colors truncate">
                      {b.nome}
                    </p>
                    <div className="flex items-center gap-3 mt-1">
                      {b.data && (
                        <span className="flex items-center gap-1 text-xs text-gray-400">
                          <Calendar size={10} />
                          {new Date(b.data).toLocaleDateString("pt-BR", {
                            day: "2-digit",
                            month: "long",
                            year: "numeric",
                          })}
                        </span>
                      )}
                      <span className="text-xs text-gray-300">
                        {formatBytes(b.tamanho)}
                      </span>
                    </div>
                  </div>

                  <Download
                    size={16}
                    className="text-gray-300 group-hover:text-gold transition-colors flex-shrink-0"
                  />
                </a>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
