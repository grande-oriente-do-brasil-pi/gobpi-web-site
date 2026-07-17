import Link from "next/link";
import { paramasonicRepository } from "infra/repository";
import ParamasonicList from "@/components/ParamasonicList";

export const metadata = {
  title: "APJ",
  description:
    "Conheça a Ação Paramaçônica Juvenil filiada ao Grande Oriente do Brasil - Piauí.",
};

export const revalidate = 60;

export default async function APJPage() {
  let unidades = [];
  try {
    unidades = await paramasonicRepository.getByType("apj");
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
            Ação Paramaçônica Juvenil - APJ
          </h1>
          <p className="text-gray-300 text-lg">
            A APJ – Ação Paramaçônica Juvenil é uma organização genuinamente
            brasileira, focada na humanização e no desenvolvimento de crianças e
            adolescentes.
          </p>
        </div>
      </div>

      {/* História */}
      <section className="py-16 bg-white">
        <div className="max-w-4xl mx-auto px-4">
          <p className="text-gold text-sm font-semibold uppercase tracking-[0.2em] mb-3">
            História
          </p>
          <h2 className="section-title">Sobre a APJ</h2>
          <div className="section-divider" />
          <div className="space-y-4 text-gray-500 italic text-sm text-justify">
            <p>
              A APJ integra jovens entre 07 e 21 anos, de ambos o sexos, para
              que possam atuar positivamente dentro da “Ação”: somando-a e
              formando-se. Como é conhecida pelos jovens e adultos envolvidos em
              suas atividades é uma proposta da maçonaria brasileira para criar
              uma reserva moral para o Brasil, sendo instituída para
              complementar a educação dos jovens, cultural, artística e
              profissionalmente, em paralelo aos ensinamentos recebidos na
              escola e no lar.
            </p>
            <p>
              Em citação à obra “Projeto Maçônico do Século: a acácia está
              florescendo!”, de Adison do Amaral, fundador da APJ/GOB, p. 23:
              “Não podemos cruzar os braços, nem condescender. Isso, pode ser
              cômodo, não maçônico. Seria decretar a falência e reconhecer vão
              todos os esforços até hoje empreendidos nos caminhos; traçados
              pelo GRANDE ARQUITETO DO UNIVERSO para a estirpe dos Maçons.”
              Ativa, participativa e dinâmica, a Maçonaria não pode ficar à
              mercê dos problemas que afligem à nossa sociedade, marginalizando
              a nova geração.
            </p>
            <p>
              Portanto, como tutores da APJ/GOB e conscientes das
              responsabilidades e das possibilidades que têm, cabe os Maçons
              promover condições para que as virtudes e as potencialidades dos
              jovens possam florescer, tirando-os da marginalidade e formando
              cidadãos ativos e participativos de sua sociedade.
            </p>
            <p>
              Assim, cada Grão-Mestre tem a missão de ser atuante como
              responsável direto pelo desenvolvimento da APJ/GOB em seu Estado.
              Para que, onde se fizer presente a Família Maçônica, ela guie os
              passos dos seus filhos. Para que possamos desenvolver nos jovens a
              união, mostrando-lhes a “força” que possuem para discutir Ações em
              benefício da coletividade.
            </p>
            <p>
              Os jovens que se agremiam aos Núcleos possuem o comum objetivo de
              melhorar as suas atitudes e os seus comportamentos ante à
              sociedade, e, ainda, de melhorar os da própria sociedade,
              promovendo à propagação do bem ao próximo. Esses jovens ao
              conquistarem atitudes e comportamentos adequados, descobrem o
              senso do dever e os caminhos de influenciar os destinos da nação,
              sob o ideal de que “o bem geral” tem precedência sobre o bem
              particular, formando adultos polidos e ilustrados.
            </p>
            <p>
              Dentre os princípios norteadores da Ação encontram-se o estudo das
              personalidades históricas brasileiras, o conhecimento
              sócio-político do país, noções de cidadania, patriotismo,
              fidelidade, ética, além do desenvolvimento de talentos adicionais
              ao esporte, artes, literatura e liderança. É o desenvolvimento da
              arte da vida com sabedoria, justiça e amor, propiciando aos jovens
              oportunidades de atuar, criar, pesquisar, criticar e ser
              criticado.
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
