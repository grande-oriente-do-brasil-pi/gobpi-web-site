import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Administração",
  description:
    "Conheça a estrutura administrativa e os dirigentes do Grande Oriente do Brasil - Piauí.",
};

const diretoria = [
  { cargo: "Grande Mestre", nome: "A ser informado" },
  { cargo: "Grande Mestre Adjunto", nome: "A ser informado" },
  { cargo: "Primeiro Grande Vigilante", nome: "A ser informado" },
  { cargo: "Segundo Grande Vigilante", nome: "A ser informado" },
  { cargo: "Grande Orador", nome: "A ser informado" },
  { cargo: "Grande Secretário Geral", nome: "A ser informado" },
  { cargo: "Grande Tesoureiro", nome: "A ser informado" },
  { cargo: "Grande Chanceler", nome: "A ser informado" },
];

const orgaos = [
  {
    nome: "Grão-Mestrado",
    descricao:
      "Órgão máximo de direção do GOB-PI, composto pelo Grande Mestre e seus adjuntos, responsável pela condução da Potência.",
  },
  {
    nome: "Secretaria Geral",
    descricao:
      "Responsável pela administração dos registros, correspondências e documentação oficial da Potência.",
  },
  {
    nome: "Grande Conselho",
    descricao:
      "Órgão deliberativo que examina e decide sobre assuntos de grande relevância para a Potência.",
  },
  {
    nome: "Grande Tribunal",
    descricao:
      "Instância judiciária que aprecia os processos disciplinares e zela pelo cumprimento dos regulamentos.",
  },
  {
    nome: "Grande Ministério Público",
    descricao:
      "Fiscaliza o cumprimento das normas e representa a Potência nos processos disciplinares.",
  },
  {
    nome: "Grande Tesouraria",
    descricao:
      "Gerencia as finanças e o patrimônio da Potência, garantindo a sustentabilidade financeira do GOB-PI.",
  },
];

export default function AdministracaoPage() {
  return (
    <>
      {/* Page header */}
      <div className="bg-gradient-to-br from-primary to-primary-dark py-20 text-center relative overflow-hidden">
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
          <p className="text-gold text-sm font-semibold uppercase tracking-[0.2em] mb-3">
            Gestão
          </p>
          <h1 className="text-white font-serif text-5xl font-bold mb-4">
            Administração
          </h1>
          <p className="text-gray-300 text-lg">
            Conheça a estrutura administrativa e os órgãos do GOB-PI.
          </p>
        </div>
      </div>

      {/* Breadcrumb */}
      <div className="bg-gray-50 py-3 border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 text-sm text-gray-500">
          <Link href="/" className="hover:text-gold transition-colors">
            Home
          </Link>
          <span className="mx-2">›</span>
          <span className="text-primary font-medium">Administração</span>
        </div>
      </div>

      {/* Diretoria */}
      <section id="diretoria" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-12">
            <p className="text-gold text-sm font-semibold uppercase tracking-[0.2em] mb-3">
              Gestão Atual
            </p>
            <h2 className="section-title">Grande Mestre e Diretoria</h2>
            <div className="section-divider mx-auto" />
            <p className="text-gray-600 max-w-2xl mx-auto">
              A diretoria do GOB-PI é eleita periodicamente pelos membros das
              lojas filiadas e conduz a Potência com base nos princípios
              maçônicos.
            </p>
          </div>

          {/* Featured: Grande Mestre */}
          <div id="grande-mestre" className="max-w-sm mx-auto mb-10">
            <div className="card p-8 text-center border-2 border-gold">
              <div className="w-24 h-24 bg-primary rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-gold font-serif font-bold text-3xl">
                  GM
                </span>
              </div>
              <span className="text-xs text-gold font-semibold uppercase tracking-widest mb-2 block">
                Grão-Mestrado
              </span>
              <h3 className="font-serif font-bold text-primary text-xl mb-1">
                Grande Mestre
              </h3>
              <p className="text-gray-500 text-sm">Gestão 2023 - 2026</p>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {diretoria.slice(1).map((membro) => (
              <div key={membro.cargo} className="card p-6 text-center">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-primary/40 font-serif font-bold text-xl">
                    G
                  </span>
                </div>
                <p className="text-xs text-gold font-semibold uppercase tracking-wide mb-1">
                  {membro.cargo}
                </p>
                <p className="text-gray-600 text-sm">{membro.nome}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Órgãos */}
      <section className="py-20 bg-cream">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-12">
            <p className="text-gold text-sm font-semibold uppercase tracking-[0.2em] mb-3">
              Estrutura
            </p>
            <h2 className="section-title">Órgãos Administrativos</h2>
            <div className="section-divider mx-auto" />
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {orgaos.map((orgao) => (
              <div
                key={orgao.nome}
                className="bg-white rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow border-l-4 border-gold"
              >
                <h3 className="font-serif font-bold text-primary text-lg mb-2">
                  {orgao.nome}
                </h3>
                <p className="text-gray-600 text-sm leading-relaxed">
                  {orgao.descricao}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Conselho */}
      <section id="conselho" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <p className="text-gold text-sm font-semibold uppercase tracking-[0.2em] mb-3">
                Governança
              </p>
              <h2 className="section-title">Grande Conselho</h2>
              <div className="section-divider" />
              <p className="text-gray-600 leading-relaxed mb-4">
                O Grande Conselho do GOB-PI é o órgão deliberativo máximo,
                composto pelos representantes eleitos das lojas filiadas e pelos
                membros da diretoria.
              </p>
              <p className="text-gray-600 leading-relaxed mb-6">
                Reúne-se periodicamente para deliberar sobre os assuntos de
                maior relevância para a Potência, incluindo eleições, alterações
                estatutárias e questões de interesse geral da Maçonaria
                Piauiense.
              </p>
              <Link href="/contato" className="btn-primary inline-block">
                Entrar em Contato
              </Link>
            </div>
            <div className="bg-primary rounded-2xl p-8 text-white">
              <h3 className="font-serif text-xl font-bold text-gold mb-6">
                Transparência e Governança
              </h3>
              <ul className="space-y-4">
                {[
                  "Eleições periódicas e democráticas",
                  "Prestação de contas anual às lojas",
                  "Regulamentos e estatutos públicos",
                  "Conselho fiscal independente",
                  "Reuniões ordinárias e extraordinárias",
                  "Publicação de atas e resoluções",
                ].map((item) => (
                  <li
                    key={item}
                    className="flex items-center gap-3 text-gray-300 text-sm"
                  >
                    <span className="text-gold text-lg">✓</span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
