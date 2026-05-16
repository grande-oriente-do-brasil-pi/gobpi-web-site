import Link from "next/link";
import { img } from "@/lib/images";

export const metadata = {
  title: "Organizações Paramaçônicas",
  description:
    "Conheça as organizações paramaçônicas filiadas ao Grande Oriente do Brasil - Piauí.",
};

const organizacoes = [
  {
    nome: "Fraternidade Feminina",
    logo: img("fraternidade.png"),
    slug: "fraternidade-feminina",
    descricao:
      "A Fraternidade Feminina Cruzeiro do Sul é uma Associação Civil Paramaçônica Feminina não iniciática, sem fins lucrativos, formada por mulheres de Maçons, assim consideradas aquelas com eles civilmente casadas, ou que com eles mantenham união estável.",
  },
  {
    nome: "Ordem DeMolay",
    logo: img("ordem-demolay.png"),
    slug: "ordem-demolay",
    descricao:
      "A Ordem DeMolay é a maior organização juvenil do mundo, de fins filosóficos, filantrópicos, e sem fins lucrativos, já tendo iniciado desde de sua origem, mais de 2,5 milhões de jovens.",
  },
  {
    nome: "Filhas de Jó",
    logo: img("filhas-de-jo.gif"),
    slug: "filhas-de-jo",
    descricao:
      "A Ordem Internacional das Filhas de Jó é uma Instituição Paramaçônica destinada à jovens do sexo feminino entre 10 e 20 anos (incompletos), visando aperfeiçoamento do Caráter.",
  },
  {
    nome: "Ação Paramaçônica Juvenil - APJ",
    logo: img("apj.jpg"),
    slug: "apj",
    descricao:
      "A APJ – Ação Paramaçônica Juvenil é uma organização genuinamente brasileira, se diferenciando das demais ordens paramaçônicas juvenis por aceitar jovens de ambos os sexos, reforçando o intuito de humanização entre estes, e instruindo- os para serem cidadãos atuantes.",
  },
];

export default function ParamaconicasPage() {
  return (
    <>
      {/* Page header */}
      <div className="bg-gradient-to-br from-primary to-primary-dark py-20 text-center relative overflow-hidden">
        <div
          className="absolute inset-0 opacity-5"
          style={{
            backgroundImage: `repeating-linear-gradient(
              45deg, transparent, transparent 40px,
              rgba(197,151,58,0.5) 40px, rgba(197,151,58,0.5) 41px
            )`,
          }}
        />
        <div className="relative max-w-3xl mx-auto px-4">
          <p className="text-gold text-sm font-semibold uppercase tracking-[0.2em] mb-3">
            Organizações Coligadas
          </p>
          <h1 className="text-white font-serif text-5xl font-bold mb-4">
            Paramaçônicas
          </h1>
          <p className="text-gray-300 text-lg">
            Entidades que ampliam a ação social e cultural da Maçonaria
            Piauiense.
          </p>
        </div>
      </div>

      {/* Intro */}
      <section className="py-16 bg-white">
        <div className="max-w-3xl mx-auto px-4 text-center">
          <p className="text-gold text-sm font-semibold uppercase tracking-[0.2em] mb-3">
            O que são
          </p>
          <h2 className="section-title">Organizações Paramaçônicas</h2>
          <div className="section-divider mx-auto" />
          <p className="text-gray-600 leading-relaxed">
            As organizações paramaçônicas são entidades coligadas à Maçonaria
            que, embora não façam parte da estrutura oficial das lojas
            simbólicas, atuam em harmonia com seus princípios. Reúnem
            familiares, simpatizantes e colaboradores que compartilham dos
            ideais de Liberdade, Igualdade e Fraternidade, ampliando o alcance
            social e cultural da instituição.
          </p>
        </div>
      </section>

      {/* Organizações */}
      <section className="py-16 bg-cream">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-12">
            <p className="text-gold text-sm font-semibold uppercase tracking-[0.2em] mb-3">
              Filiadas ao GOB-PI
            </p>
            <h2 className="section-title">Nossas Organizações</h2>
            <div className="section-divider mx-auto" />
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {organizacoes.map((org) => (
              <div
                key={org.nome}
                className="bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow overflow-hidden flex flex-col"
              >
                {/* Header do card */}
                <div className="bg-primary px-6 py-5 flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-gold flex items-center justify-center flex-shrink-0">
                    <img
                      src={org.logo}
                      alt={`Logo da ${org.nome}`}
                      className="w-full h-full object-cover rounded-full"
                    />
                  </div>
                  <h3 className="text-white font-serif font-bold text-lg leading-tight">
                    {org.nome}
                  </h3>
                </div>

                {/* Body do card */}
                <div className="p-6 flex flex-col justify-between flex-1">
                  <div>
                    <p className="text-gray-600 text-sm leading-relaxed mb-6 text-justify">
                      {org.descricao}
                    </p>
                  </div>
                  <div className="mt-auto">
                    <div className="space-y-2 border-t border-gray-100 pt-4 mb-6"></div>
                    <Link
                      href={`/paramaconicas/${org.slug}`}
                      className="block text-center bg-primary hover:bg-gold text-white text-sm font-semibold py-2 rounded-lg transition-colors"
                    >
                      Ver mais →
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 bg-primary text-center">
        <div className="max-w-2xl mx-auto px-4">
          <h2 className="text-white font-serif text-3xl font-bold mb-4">
            Quer saber mais?
          </h2>
          <p className="text-gray-400 mb-8">
            Entre em contato com o GOB-PI para informações sobre como participar
            das organizações paramaçônicas.
          </p>
          <Link
            href="/contato"
            className="bg-gold hover:bg-gold-dark text-white px-8 py-4 rounded font-semibold transition-colors"
          >
            Entre em Contato
          </Link>
        </div>
      </section>
    </>
  );
}
