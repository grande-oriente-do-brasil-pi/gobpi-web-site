import Link from "next/link";
import paramasonic from "../../../../infra/repository/paramasonic.js";

export const metadata = {
  title: "Ordem DeMolay",
  description:
    "Conheça a Ordem DeMolay filiada ao Grande Oriente do Brasil - Piauí.",
};

export default async function OrdemDeMolayPage() {
  let unidades = [];
  try {
    unidades = await paramasonic.getByType("demolay");
  } catch {
    // DB indisponível
  }
  return (
    <>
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
            Paramaçônicas
          </p>
          <h1 className="text-white font-serif text-5xl font-bold mb-4">
            Ordem DeMolay
          </h1>
          <p className="text-gray-300 text-lg">
            A Ordem DeMolay é a maior organização juvenil do mundo, de fins
            filosóficos, filantrópicos, e sem fins lucrativos.
          </p>
        </div>
      </div>

      {/* História */}
      <section className="py-16 bg-white">
        <div className="max-w-4xl mx-auto px-4">
          <p className="text-gold text-sm font-semibold uppercase tracking-[0.2em] mb-3">
            História
          </p>
          <h2 className="section-title">Sobre a Ordem DeMolay</h2>
          <div className="section-divider" />
          <div className="space-y-4 text-gray-500 italic text-sm text-justify">
            <p>
              A Ordem DeMolay é um grupo de jovens patrocinado e apoiado pela
              maçonaria desde 1919, que foi criado nos Estados Unidos da América
              por um Maçom da cidade de Kansas City chamado Frank Sherman Land.
            </p>
            <p>
              Nossa Ordem tem por objetivo criar bons cidadãos, que respeitam as
              leis, que convivem em harmonia com a sociedade, que auxiliam o
              próximo em suas necessidades básicas e educacionais e que, por
              meio do exemplo, sirvam como modelo a ser seguido por todos os
              jovens. Ou, nas palavras do Primeiro Diácono na Cerimônia de
              Iniciação:
            </p>
            <blockquote className="border-l-4 border-gold pl-4 text-gray-600">
              O grande objetivo de nossa Ordem é ensinar e praticar as virtudes
              que nos levam a uma vida pura, reta, patriótica e reverente, como
              a melhor preparação para a maioridade da qual nos aproximamos. Nós
              procuramos, sinceramente, ser melhores filhos, melhores irmãos e
              melhores amigos, para que, ao chegarmos aos anos da maioridade,
              possamos ser melhores homens.
            </blockquote>
            <p>
              O Capítulo DeMolay é responsável por conceder os Graus Iniciático
              e DeMolay e é a célula base de nossa Ordem. Existe também a Ordem
              Sagrada dos Soldados Companheiros de Jacques DeMolay, que se reúne
              em Priorados, responsáveis por conceder o Grau de Nobre Cavaleiro
              e do Ébano e algumas outras encenações opcionais. Além dessas duas
              organizações temos também a Corte de Chevalier, que congrega os
              DeMolays que receberam o Grau de Chevalier, a maior honraria que
              um membro ativo pode receber.
            </p>
            <p>
              Cada uma dessas organizações congrega jovens de diferentes idades
              e que possuem necessidades e aspirações diferentes e você, como um
              membro, poderá aprender várias e preciosas lições que lhe
              auxiliarão na vida adulta, tais como:
            </p>
            <ul className="list-disc list-inside text-gray-600">
              <li>Desenvolvimento de habilidades de liderança</li>
              <li>Trabalho em equipe e colaboração</li>
              <li>Respeito e tolerância</li>
              <li>Responsabilidade social e cidadania</li>
              <li>Autoconfiança e autoestima</li>
            </ul>
            <p>
              Mais informações sobre a Ordem DeMolay podem ser encontradas em
              seu site oficial:{" "}
              <a
                href="https://www.demolay.org/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:underline"
              >
                www.demolay.org
              </a>
              .
            </p>
          </div>
        </div>
      </section>

      {/* Capitulos */}
      <section className="py-16 bg-cream">
        <div className="max-w-4xl mx-auto px-4">
          <p className="text-gold text-sm font-semibold uppercase tracking-[0.2em] mb-3">
            Capítulos
          </p>
          <h2 className="section-title">Unidades patrocinadas</h2>
          <div className="section-divider" />
          {unidades.length === 0 ? (
            <p className="text-gray-400 italic text-sm text-center">
              Nenhuma unidade cadastrada.
            </p>
          ) : (
            <div className="grid sm:grid-cols-2 gap-6">
              {unidades.map((u) => (
                <div
                  key={u.id}
                  className="bg-white rounded-xl p-5 shadow-sm border-l-4 border-gold"
                >
                  <p className="text-xs text-gold font-semibold uppercase tracking-wide mb-1">
                    {u.city}
                  </p>
                  <p className="text-primary font-medium">{u.name}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="py-12 bg-primary text-center">
        <div className="max-w-xl mx-auto px-4">
          <h2 className="text-white font-serif text-2xl font-bold mb-4">
            Quer participar?
          </h2>
          <p className="text-gray-400 text-sm mb-6">
            Entre em contato com o GOB-PI para mais informações.
          </p>
          <Link
            href="/contato"
            className="bg-gold hover:bg-gold-dark text-white px-8 py-3 rounded font-semibold transition-colors"
          >
            Entre em Contato
          </Link>
        </div>
      </section>
    </>
  );
}
