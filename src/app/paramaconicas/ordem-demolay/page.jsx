import Link from "next/link";
import { paramasonicRepository } from "infra/repository";
import ParamasonicList from "@/components/ParamasonicList";

export const metadata = {
  title: "Ordem DeMolay",
  description:
    "Conheça a Ordem DeMolay filiada ao Grande Oriente do Brasil - Piauí.",
};

export const revalidate = 60;

export default async function OrdemDeMolayPage() {
  let unidades = [];
  try {
    unidades = await paramasonicRepository.getByType("demolay");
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
              jovens. Ou, nas palavras do irmão Orador na Cerimônia das Flores:
            </p>
            <blockquote className="border-l-4 border-gold pl-4 text-gray-600">
              Meus Irmãos, vocês acabam de receber (receberam) permissão para
              usarem como seu, o nome de uma das figuras de cavaleiro mais
              heroicas do mundo. Agora vocês podem dizer “Eu sou um DeMolay”.
              Serem considerados dignos do privilégio de entrar para o
              companheirismo deste grande exército de jovens, tanto aqui quanto
              no estrangeiro, que se dedicam aos ideais de Jacques DeMolay,
              demonstra a nossa confiança de que a pureza de seus propósitos
              guiará seu progresso para os mais elevados tipos de homens. Ser
              aceito como DeMolay é, portanto, uma honra da qual qualquer jovem
              pode realmente se orgulhar.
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
                href="https://www.demolay.org.br/"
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
          <ParamasonicList unidades={unidades} />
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
