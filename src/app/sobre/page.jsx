import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { exGreatMastersRepository } from "infra/repository";
import MemberAvatar from "@/components/MemberAvatar";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "O GOB-PI",
  description:
    "Conheça a história, missão, valores e liderança do Grande Oriente do Brasil - Piauí (GOB-PI).",
};

export default async function SobrePage() {
  let graoMestres = [];
  try {
    graoMestres = await exGreatMastersRepository.getAll();
  } catch {
    // DB indisponível
  }

  const currentYear = new Date().getFullYear();
  const currentGM = graoMestres[0]; // já ordenado por end_year DESC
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
                  A ideia de criação do Grande Oriente do Brasil - Piauí
                  (GOB-PI) começou em 1948, nessa época, já existiam lojas
                  maçônicas no estado, dentre elas, a pioneira Caridade II. O
                  sonho de ter um Grande Oriente em nosso estado durou até 1969,
                  quando as lojas piauienses aprovaram, em sessão especial, a
                  criação do GOB-PI, sendo este fundado em 29/11/1969 e
                  instalado no dia 25/07/1970, tornando-se a principal potência
                  maçônica do estado.
                </p>
                <p>
                  Desde sua fundação, o GOB-PI tem atuado ativamente no
                  desenvolvimento social, moral e intelectual do povo piauiense,
                  destacando a criação da Fundação Sinval de Castro, que tem
                  como objetivo, juntamente com a Secretaria de Educação
                  Estadual, garantir condições para o ensino e desenvolvimento
                  de crianças, na Unidade Escolar Sinval de Castro funcionando
                  em tempo integral.
                </p>
                <p>
                  Ao longo de mais de 55 anos de existência, o Grande Oriente do
                  Brasil Piauí construiu uma história marcada pelo compromisso
                  com os princípios que norteiam nossa Ordem: Liberdade,
                  Igualdade e Fraternidade.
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
                    year: "1958",
                    event:
                      "Tratado de Mútuo Reconhecimento, Fraternal Amizade e Estreita Colaboração com a Grande Loja Maçônica do Estado do Piauí",
                  },
                  {
                    year: "1969",
                    event:
                      "Aprovação da criação do GOB-PI em sessão especial das lojas piauienses e fundação do GOB-PI em 29/11/1969",
                  },
                  {
                    year: "1970",
                    event: "Instalação do GOB-PI em 25/07/1970",
                  },
                  {
                    year: "1971",
                    event:
                      "Criação da COPAU (Comissão de Pecúlio e Assistência de Urgência)",
                  },
                  {
                    year: "1998",
                    event:
                      "Fundação da Academia Maçônica de Letras do Piauí (AMALPI)",
                  },
                  {
                    year: "2000",
                    event: "Criação da Fundação Sinval de Castro",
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
          {graoMestres.length === 0 ? (
            <p className="text-center text-gray-400 italic text-sm">
              Nenhum registro encontrado.
            </p>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {graoMestres.map((gm) => {
                const isAtual =
                  gm.id === currentGM?.id && gm.end_year >= currentYear;
                return (
                  <div
                    key={gm.id}
                    className={`rounded-xl p-6 border-2 transition-all ${
                      isAtual
                        ? "border-gold bg-amber-50"
                        : "border-gray-100 hover:border-gold/40"
                    }`}
                  >
                    <div className="w-20 h-20 rounded-full overflow-hidden mx-auto mb-4 border-2 border-gold bg-primary">
                      <MemberAvatar
                        src={gm.photo_url}
                        alt={gm.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    {isAtual && (
                      <span className="block text-center text-xs font-semibold text-gold uppercase tracking-wide mb-2">
                        Grão-Mestre Atual
                      </span>
                    )}
                    <h3 className="font-serif font-bold text-primary text-center mb-1">
                      {gm.name}
                    </h3>
                    <p className="text-gray-500 text-sm text-center">
                      {gm.start_year} – {gm.end_year}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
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
