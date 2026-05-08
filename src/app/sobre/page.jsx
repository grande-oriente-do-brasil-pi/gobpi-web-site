import Link from "next/link";
import { ArrowRight } from "lucide-react";

export const metadata = {
  title: "O GOB-PI",
  description:
    "Conheça a história, missão, valores e liderança do Grande Oriente do Brasil - Piauí (GOB-PI).",
};

const graoMestres = [
  { nome: "Grão-Mestre Atual", periodo: "2023 - presente", status: "atual" },
  {
    nome: "José Alves de Moraes Filho",
    periodo: "1978 - 1980",
    status: "histórico",
  },
  {
    nome: "Raimundo Nonato de Oliveira Lima",
    periodo: "1981 - 1984",
    status: "histórico",
  },
  {
    nome: "Francisco José Leite Chaves",
    periodo: "1985 - 1990",
    status: "histórico",
  },
  {
    nome: "Antônio de Pádua Carvalho",
    periodo: "1991 - 1998",
    status: "histórico",
  },
  { nome: "Barbosa Nunes", periodo: "1999 - 2010", status: "histórico" },
];

export default function SobrePage() {
  return (
    <>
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
            Conheça-nos
          </p>
          <h1 className="text-white font-serif text-5xl font-bold mb-4">
            O GOB-PI
          </h1>
          <p className="text-gray-300 text-lg">
            Grande Oriente do Brasil - Piauí. A potência maçônica do estado do
            Piauí.
          </p>
        </div>
      </div>

      <div className="bg-gray-50 py-3 border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 text-sm text-gray-500">
          <Link href="/" className="hover:text-gold transition-colors">
            Home
          </Link>
          <span className="mx-2">›</span>
          <span className="text-primary font-medium">O GOB-PI</span>
        </div>
      </div>

      <section id="historia" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <p className="text-gold text-sm font-semibold uppercase tracking-[0.2em] mb-3">
                Nossa Trajetória
              </p>
              <h2 className="section-title">História do GOB-PI</h2>
              <div className="section-divider" />
              <div className="space-y-4 text-gray-600 leading-relaxed">
                <p>
                  O Grande Oriente do Brasil - Piauí (GOB-PI) foi fundado em
                  1977, tornando-se a principal potência maçônica do estado do
                  Piauí. Ao longo de mais de 47 anos de existência, construiu
                  uma história marcada pelo compromisso com os princípios da
                  Liberdade, Igualdade e Fraternidade.
                </p>
                <p>
                  Desde sua fundação, o GOB-PI tem atuado ativamente no
                  desenvolvimento social, moral e intelectual do povo piauiense,
                  congregando em sua jurisdição dezenas de lojas simbólicas
                  espalhadas por todo o estado.
                </p>
                <p>
                  Em 2017, a abertura do Ano Maçônico atraiu mais de 1.200
                  pessoas ao Eldorado Country Clube em Teresina, demonstrando a
                  vitalidade e o crescimento da Maçonaria Piauiense.
                </p>
              </div>
            </div>
            <div className="bg-primary rounded-2xl p-8 text-white">
              <h3 className="font-serif text-2xl font-bold text-gold mb-6">
                Linha do Tempo
              </h3>
              <div className="space-y-6">
                {[
                  {
                    year: "1977",
                    event: "Fundação do GOB-PI em Teresina, Piauí",
                  },
                  {
                    year: "1985",
                    event: "Expansão para o interior do estado com novas lojas",
                  },
                  {
                    year: "1999",
                    event: "Período de grande crescimento institucional",
                  },
                  {
                    year: "2017",
                    event:
                      "Abertura do Ano Maçônico reúne mais de 1.200 pessoas",
                  },
                  {
                    year: "2025",
                    event: "GOB-PI celebra 47+ anos de tradição e fraternidade",
                  },
                ].map((item) => (
                  <div key={item.year} className="flex gap-4">
                    <div className="w-16 flex-shrink-0">
                      <span className="text-gold font-bold">{item.year}</span>
                    </div>
                    <div className="flex-1 border-l border-white/20 pl-4 pb-4">
                      <p className="text-gray-300 text-sm">{item.event}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="missao" className="py-20 bg-cream">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-12">
            <p className="text-gold text-sm font-semibold uppercase tracking-[0.2em] mb-3">
              O que nos guia
            </p>
            <h2 className="section-title">Missão e Valores</h2>
            <div className="section-divider mx-auto" />
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                letra: "M",
                titulo: "Missão",
                texto:
                  "Congregar homens de bem que buscam o aperfeiçoamento moral e intelectual, contribuindo para o progresso e o bem-estar da sociedade piauiense e brasileira.",
              },
              {
                letra: "V",
                titulo: "Visão",
                texto:
                  "Ser reconhecida como uma instituição de excelência na promoção dos valores humanos, na formação de cidadãos íntegros e na construção de uma sociedade mais justa e fraterna.",
              },
              {
                letra: "V",
                titulo: "Valores",
                lista: [
                  "Liberdade de pensamento e consciência",
                  "Igualdade entre todos os seres humanos",
                  "Fraternidade universal",
                  "Ética e integridade",
                  "Respeito à diversidade",
                ],
              },
            ].map((item) => (
              <div
                key={item.titulo}
                className="bg-white rounded-xl p-8 shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="w-12 h-12 bg-primary rounded-lg flex items-center justify-center mb-4">
                  <span className="text-gold font-serif font-bold text-xl">
                    {item.letra}
                  </span>
                </div>
                <h3 className="font-serif font-bold text-primary text-xl mb-3">
                  {item.titulo}
                </h3>
                {item.texto && (
                  <p className="text-gray-600 text-sm leading-relaxed">
                    {item.texto}
                  </p>
                )}
                {item.lista && (
                  <ul className="text-gray-600 text-sm space-y-2">
                    {item.lista.map((v) => (
                      <li key={v} className="flex items-center gap-2">
                        <span className="text-gold">▸</span> {v}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="ex-grao-mestres" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-12">
            <p className="text-gold text-sm font-semibold uppercase tracking-[0.2em] mb-3">
              Nossa Liderança
            </p>
            <h2 className="section-title">Ex Grão-Mestres</h2>
            <div className="section-divider mx-auto" />
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {graoMestres.map((gm) => (
              <div
                key={gm.nome}
                className={`rounded-xl p-6 border-2 transition-all ${
                  gm.status === "atual"
                    ? "border-gold bg-amber-50"
                    : "border-gray-100 hover:border-gold/40"
                }`}
              >
                <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-gold font-serif font-bold text-xl">
                    GM
                  </span>
                </div>
                {gm.status === "atual" && (
                  <span className="block text-center text-xs font-semibold text-gold uppercase tracking-wide mb-2">
                    Grão-Mestre Atual
                  </span>
                )}
                <h3 className="font-serif font-bold text-primary text-center mb-1">
                  {gm.nome}
                </h3>
                <p className="text-gray-500 text-sm text-center">
                  {gm.periodo}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="paramaconicas" className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-12">
            <p className="text-gold text-sm font-semibold uppercase tracking-[0.2em] mb-3">
              Organizações Coligadas
            </p>
            <h2 className="section-title">Organizações Paramacônicas</h2>
            <div className="section-divider mx-auto" />
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                nome: "Ordens de Adoção",
                desc: "Organizações que congregam familiares dos maçons nos princípios maçônicos.",
              },
              {
                nome: "Grêmio Literário",
                desc: "Grupo dedicado ao fomento da literatura, filosofia e artes entre os irmãos.",
              },
              {
                nome: "Grupo Beneficente",
                desc: "Ações de caridade e solidariedade em prol das comunidades carentes do Piauí.",
              },
            ].map((org) => (
              <div key={org.nome} className="card p-6">
                <h3 className="font-serif font-bold text-primary text-lg mb-2">
                  {org.nome}
                </h3>
                <p className="text-gray-600 text-sm leading-relaxed">
                  {org.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 bg-primary text-center">
        <div className="max-w-2xl mx-auto px-4">
          <h2 className="text-white font-serif text-3xl font-bold mb-4">
            Quer saber mais?
          </h2>
          <p className="text-gray-400 mb-8">
            Entre em contato conosco ou conheça mais sobre a Maçonaria.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/contato" className="btn-primary">
              Entre em Contato
            </Link>
            <Link
              href="/maconaria"
              className="btn-outline border-white text-white hover:bg-white hover:text-primary inline-flex items-center gap-2"
            >
              Sobre a Maçonaria <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
