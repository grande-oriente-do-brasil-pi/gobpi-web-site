import Link from "next/link";
import { ArrowRight } from "lucide-react";

export const metadata = {
  title: "Maçonaria",
  description:
    "Entenda o que é a Maçonaria, seus princípios, história, como se tornar um maçom e as lojas filiadas ao GOB-PI no Piauí.",
};

const graus = [
  {
    numero: "1º",
    nome: "Aprendiz",
    image: "/images/aprendiz.png",
    descricao:
      "O candidato iniciado aprende os primeiros ensinamentos simbólicos e começa sua jornada de autoconhecimento.",
  },
  {
    numero: "2º",
    nome: "Companheiro",
    image: "/images/companheiro.png",
    descricao:
      "Amplia seu conhecimento dos símbolos e ferramentas maçônicas, desenvolvendo suas virtudes.",
  },
  {
    numero: "3º",
    nome: "Mestre",
    image: "/images/mestre.png",
    descricao:
      "Alcança a plenitude do grau simbólico, compreendendo os grandes mistérios e responsabilidades da Ordem.",
  },
];

export default function MaconariaPage() {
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
            Conheça
          </p>
          <h1 className="text-white font-serif text-5xl font-bold mb-4">
            Maçonaria
          </h1>
          <p className="text-gray-300 text-lg">
            Uma fraternidade universal dedicada ao aperfeiçoamento do homem e ao
            bem da humanidade.
          </p>
        </div>
      </div>

      <div className="bg-gray-50 py-3 border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 text-sm text-gray-500">
          <Link href="/" className="hover:text-gold transition-colors">
            Home
          </Link>
          <span className="mx-2">›</span>
          <span className="text-primary font-medium">Maçonaria</span>
        </div>
      </div>

      <section id="o-que-e" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <p className="text-gold text-sm font-semibold uppercase tracking-[0.2em] mb-3">
                Entenda
              </p>
              <h2 className="section-title">O que é a Maçonaria?</h2>
              <div className="section-divider" />
              <div className="space-y-4 text-gray-600 leading-relaxed">
                <p>
                  A Maçonaria é uma associação filosófica, filantrópica e
                  progressiva que se utiliza dos símbolos e ferramentas da
                  construção civil para transmitir ensinamentos morais e éticos.
                  É a maior fraternidade do mundo, presente em praticamente
                  todos os países.
                </p>
                <p>
                  Fundada sob os princípios de Liberdade, Igualdade e
                  Fraternidade, a Maçonaria reúne homens de diferentes origens,
                  credos e profissões em torno de valores universais que
                  transcendem as diferenças individuais.
                </p>
                <p>
                  Seus membros, chamados de Maçons, comprometem-se a trabalhar
                  pelo aperfeiçoamento de si mesmos e a contribuir para o bem da
                  humanidade, praticando a beneficência e auxiliando os irmãos
                  em necessidade.
                </p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {[
                {
                  title: "Filosófica",
                  desc: "Utiliza a simbologia para transmitir ensinamentos morais",
                  icon: "🔭",
                },
                {
                  title: "Filantrópica",
                  desc: "Engajada em ações sociais e beneficentes",
                  icon: "❤️",
                },
                {
                  title: "Progressiva",
                  desc: "Voltada para o desenvolvimento contínuo do ser humano",
                  icon: "📈",
                },
                {
                  title: "Universal",
                  desc: "Presente em quase todos os países do mundo",
                  icon: "🌍",
                },
              ].map((item) => (
                <div
                  key={item.title}
                  className="bg-cream rounded-xl p-6 text-center"
                >
                  <div className="text-4xl mb-3">{item.icon}</div>
                  <h3 className="font-serif font-bold text-primary mb-2">
                    {item.title}
                  </h3>
                  <p className="text-gray-600 text-xs leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id="valores" className="py-20 bg-cream">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-12">
            <p className="text-gold text-sm font-semibold uppercase tracking-[0.2em] mb-3">
              Fundamentos
            </p>
            <h2 className="section-title">Princípios e Valores</h2>
            <div className="section-divider mx-auto" />
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                titulo: "Liberdade",
                texto:
                  "A Maçonaria defende a liberdade de pensamento, consciência e expressão. Cada maçom é livre para professar sua fé e suas crenças políticas, desde que respeite o direito dos outros.",
                icon: "🔓",
              },
              {
                titulo: "Igualdade",
                texto:
                  "No interior do templo maçônico, todos os irmãos são iguais, independentemente de sua posição social, financeira, política ou religiosa. A grandeza do homem está em seu caráter.",
                icon: "⚖️",
              },
              {
                titulo: "Fraternidade",
                texto:
                  "O vínculo fraternal que une os maçons transcende fronteiras geográficas e culturais. Os irmãos se auxiliam mutuamente e trabalham juntos pelo bem comum da sociedade.",
                icon: "🤝",
              },
            ].map((v) => (
              <div
                key={v.titulo}
                className="bg-white rounded-xl p-8 shadow-sm text-center"
              >
                <div className="text-5xl mb-4">{v.icon}</div>
                <h3 className="font-serif font-bold text-primary text-xl mb-4">
                  {v.titulo}
                </h3>
                <p className="text-gray-600 text-sm leading-relaxed">
                  {v.texto}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="graus" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-12">
            <p className="text-gold text-sm font-semibold uppercase tracking-[0.2em] mb-3">
              Iniciação
            </p>
            <h2 className="section-title">Graus Maçônicos</h2>
            <div className="section-divider mx-auto" />
            <p className="text-gray-600 max-w-2xl mx-auto">
              Na Maçonaria Simbólica existem três graus fundamentais que formam
              a base do aprendizado maçônico.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {graus.map((grau) => (
              <div key={grau.nome} className="text-center">
                <div
                  className="w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-4 border-4 border-gold overflow-hidden"
                  style={{
                    background:
                      "repeating-linear-gradient(45deg, #f5efef 0px, #faf2f2 2px, #fff 2px, #fff 10px)",
                  }}
                >
                  <img
                    src={grau.image}
                    alt={grau.nome}
                    className="w-full h-full object-cover"
                  />
                </div>
                <h3 className="font-serif font-bold text-primary text-xl mb-2">
                  {grau.nome}
                </h3>
                <p className="text-gray-600 text-sm leading-relaxed">
                  {grau.descricao}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section
        id="como-ser"
        className="py-20 bg-primary relative overflow-hidden"
      >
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
        <div className="relative max-w-7xl mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <p className="text-gold text-sm font-semibold uppercase tracking-[0.2em] mb-3">
                Filiação
              </p>
              <h2 className="text-white font-serif text-4xl font-bold mb-4">
                Como se tornar um Maçom?
              </h2>
              <div className="w-16 h-1 bg-gold mb-6" />
              <div className="space-y-4 text-gray-300 leading-relaxed">
                <p>
                  Para ingressar na Maçonaria, o candidato deve ser um homem
                  livre, de boa conduta moral, acreditar em um Ser Supremo e ter
                  mais de 21 anos de idade.
                </p>
                <p>
                  O processo de admissão começa com a apresentação por um irmão
                  maçom que conhece o candidato e pode atestar sua probidade
                  moral.
                </p>
              </div>
            </div>
            <div className="space-y-4">
              {[
                {
                  step: "01",
                  title: "Requisitos Básicos",
                  desc: "Ser homem livre, de boa conduta moral, acreditar em um Ser Supremo e ter 21+ anos.",
                },
                {
                  step: "02",
                  title: "Apresentação",
                  desc: "Ser apresentado por um irmão maçom que possa atestar sua conduta moral.",
                },
                {
                  step: "03",
                  title: "Avaliação",
                  desc: "A loja avalia a candidatura e vota por escrutínio secreto sobre a admissão.",
                },
                {
                  step: "04",
                  title: "Iniciação",
                  desc: "Aprovado, o candidato passa pela cerimônia de iniciação e recebe o grau de Aprendiz.",
                },
              ].map((step) => (
                <div
                  key={step.step}
                  className="flex gap-4 bg-white/10 rounded-xl p-4"
                >
                  <span className="text-gold font-serif font-bold text-2xl flex-shrink-0 w-10">
                    {step.step}
                  </span>
                  <div>
                    <h4 className="text-white font-semibold mb-1">
                      {step.title}
                    </h4>
                    <p className="text-gray-400 text-sm">{step.desc}</p>
                  </div>
                </div>
              ))}
              <Link
                href="/contato"
                className="btn-primary inline-flex items-center gap-2 mt-4"
              >
                Entre em Contato <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section id="faq" className="py-20 bg-gray-50">
        <div className="max-w-3xl mx-auto px-4">
          <div className="text-center mb-12">
            <p className="text-gold text-sm font-semibold uppercase tracking-[0.2em] mb-3">
              Perguntas Frequentes
            </p>
            <h2 className="section-title">Sobre a Maçonaria</h2>
            <div className="section-divider mx-auto" />
          </div>
          <div className="space-y-4">
            {[
              {
                pergunta:
                  "Por que a Maçonaria é Filosófica, Filantrópica e Progressista?",
                resposta:
                  "É filosófica porque em seus atos e cerimônias ela trata da essência, propriedades e efeitos das causas naturais. Investiga as leis da natureza e relaciona as primeiras bases da moral e da ética pura. É filantrópica porque não está constituída para obter lucro pessoal de nenhuma classe, senão, pelo contrário, suas arrecadações e seus recursos se destinam ao bem-estar do gênero humano, sem distinção de nacionalidade, sexo, religião ou raça. Procura conseguir a felicidade dos homens por meio da elevação espiritual e pela tranquilidade da consciência. É progressista porque partindo do princípio da imortalidade e da crença em um princípio criador regular e infinito, não se aferra a dogmas, prevenções ou superstições. E não põe nenhum obstáculo ao esforço dos seres humanos na busca da verdade, nem reconhece outro limite nessa busca senão o da razão com base na ciência.",
              },
              {
                pergunta: "Quais são os seus princípios?",
                resposta:
                  "A liberdade dos indivíduos e dos grupos humanos, sejam eles instituições, raças, nações; a igualdade de direitos e obrigações dos seres e grupos sem distinguir a religião, a raça ou nacionalidade; a fraternidade de todos os homens, já que somos todos filhos do mesmo CRIADOR e, portanto, humanos e como conseqüência, a fraternidade entre todas as nações.",
              },
              {
                pergunta: "Qual o seu lema?",
                resposta:
                  "Ciência – Justiça – Trabalho: Ciência, para esclarecer os espíritos e elevá-los; Justiça, para equilibrar e enaltecer as .relações humanas; e Trabalho por meio do qual os homens se dignificam e se tornam independentes economicamente. Em uma palavra, a Maçonaria trabalha para o melhoramento intelectual, moral e social da humanidade.",
              },
              {
                pergunta: "Qual é seu objetivo?",
                resposta:
                  "Seu objetivo é a investigação da verdade, o exame da moral e a prática das virtudes.",
              },
              {
                pergunta: "A Maçonaria é uma sociedade secreta?",
                resposta:
                  "Não, pela simples razão de que sua existência é amplamente conhecida. As autoridades de vários países lhe concedem personalidade jurídica. Seus fins são amplamente difundidos em dicionários, enciclopédias, livros de história etc. O único segredo que existe e não se conhece senão por meio do ingresso na instituição, são os meios para se reconhecer os maçons entre si, em qualquer parte do mundo e o modo de interpretar seus símbolos e os ensinamentos neles contidos.",
              },
              {
                pergunta: "A Maçonaria é uma religião?",
                resposta:
                  "Não. A Maçonaria não é uma religião. É uma sociedade que tem por objetivo unir os homens entre si. União recíproca, no sentido mais amplo e elevado do termo. E nesse seu esforço de união dos homens, admite em seu seio pessoas de todos os credos religiosos sem nenhuma distinção.",
              },
              {
                pergunta: "A Maçonaria é religiosa?",
                resposta:
                  "Sim, é religiosa, porque reconhece a existência de um único princípio criador, regulador, absoluto, supremo e infinito ao qual se dá, o nome de GRANDE ARQUITETO DO UNIVERSO, porque é uma entidade espiritualista em contra posição ao predomínio do materialismo. Estes fatores que são essenciais e indispensáveis para a interpretação verdadeiramente religiosa e lógica do UNIVERSO, formam a base de sustentação e as grandes diretrizes de toda ideologia e atividade maçônicas.",
              },
              {
                pergunta:
                  "Para ser Maçom é necessário renunciar à religião a qual se pertence?",
                resposta:
                  "Não, porque a Maçonaria abriga em seu seio homens de qualquer religião, desde que acreditem em um só Criador, o GRANDE ARQUITETO DO UNIVERSO, que é Deus. Geralmente existe essa crença entre os católicos, mas ilustres prelados tem pertencido à Ordem Maçônica; entre outros, o Cura Hidalgo, Paladino da Liberdade Mexicana; o Padre Calvo, fundador da Maçonaria na América Central; o Arcebispo da Venezuela, Don Ramon Ignácio Mendez; Padre Diogo Antonio Feijó; Cônegos Luiz Vieira, José da Silva de Oliveira Rolin, da Inconfidência Mineira, Frei Miguelino, Frei Caneca e muitos outros.",
              },
              {
                pergunta: "Quais outros homens ilustres que foram Maçons?",
                resposta:
                  "Filósofos como Voltaire, Goethe e Lessing; Músicos como Beethoven, Haydn e Mozart; Militares como Frederico o Grande, Napoleão e Garibaldi; Poetas como Byron, Lamartine e Hugo; Escritores como Castellar, Mazzini e Espling.",
              },
              {
                pergunta:
                  "Quais os nomes de destaque no Brasil que foram Maçons?",
                resposta:
                  "D. Pedro I, José Bonifácio, Gonçalves Lêdo, Luis Alves de Lima e Silva (Duque de Caxias), Deodoro da Fonseca, Floriano Peixoto, Prudente de Morais, Campos Salles, Rodrigues Alves, Nilo Peçanha, Hermes da Fonseca, Wenceslau Braz, Washington Luiz, Rui Barbosa e muitos outros.",
              },
              {
                pergunta: "Quais as principais obras da Maçonaria no Brasil?",
                resposta:
                  "A Independência, a Abolição e a República. Isto para citar somente os três maiores feitos da nossa história, em que os maçons tomaram parte ativa.",
              },
              {
                pergunta: "Então a Maçonaria é tolerante?",
                resposta:
                  "A Maçonaria é eminentemente tolerante e exige dos seus. membros a mais ampla tolerância. Respeita as. Opiniões políticas e crenças religiosas de todos os homens, reconhecendo que todas as religiões e ideais políticos são igualmente respeitáveis e rechaça toda pretensão de outorgar situações de privilégio a qualquer uma delas em particular.",
              },
              {
                pergunta: "O que a Maçonaria combate?",
                resposta:
                  "A ignorância, a superstição, o fanatismo. O orgulho, a intemperança, o vício, a discórdia, a dominação e os privilégios.",
              },
              {
                pergunta:
                  "Quais as condições individuais indispensáveis para poder pertencer a Maçonaria?",
                resposta:
                  "Crer na existência de um princípio Criador; ser homem livre e de bons costumes; ser consciente de seus deveres para com a Pátria, seus semelhantes e consigo mesmo; ter uma profissão ou oficio lícito e honrado que lhe permita prover suas necessidades pessoais e de sua família e a sustentação das obras da Instituição.",
              },
              {
                pergunta: "O que se exige dos Maçons?",
                resposta:
                  "Em princípio, tudo aquilo que se exige ao ingresso em qualquer outra instituição: respeito aos seus estatutos, regulamentos e acatamento às resoluções da maioria, tomadas de acordo com os princípios que as regem; amor à Pátria; respeito aos governos legalmente constituídos; acatamento às leis do país em que viva, etc. E em particular: a guarda do sigilo dos rituais maçônicos; conduta correta e digna dentro e fora da Maçonaria; a dedicação de parte do seu tempo para assistir às reuniões maçônicas; a prática da moral, da igualdade e da solidariedade humana e da justiça em toda a sua plenitude. Ademais, se proíbe terminantemente dentro da instituição, as discussões políticas e religiosas, porque prefere uma ampla base de entendimento entre os homens afim de evitar que sejam divididos por pequenas questões da vida civil.",
              },
              {
                pergunta: "O que é um Templo Maçônico?",
                resposta:
                  "É um lugar onde se reúnem os maçons periodicamente para praticar as cerimônias ritualísticas que lhes são permitidas, em um ambiente fraternal e propício para concentrar sua atenção e esforços para melhorar seu caráter, sua vida espiritual e desenvolver seu sentimento de responsabilidade, fazendo-lhes meditar tranqüilamente sobre a missão do homem na vida, recordando-lhes constantemente os valores eternos cujo cultivo lhes possibilitará acercar-se da verdade.",
              },
              {
                pergunta: "O que se obtêm sendo Maçom?",
                resposta:
                  "A possibilidade de aperfeiçoar-se, de instruir-se, de disciplinar-se, de conviver com pessoas que, por suas palavras, por suas obras, podem constituir-se em exemplos; encontrar afetos fraternais em qualquer lugar em que se esteja dentro ou fora do país. Finalmente, a enorme satisfação de haver contribuído, mesmo em pequena parcela, para a obra moral e grandiosa levada a efeito pelos homens. A Maçonaria não considera possível o progresso senão na base de respeito à personalidade, à justiça social e a mais estreita solidariedade entre os homens. Ostenta o seu lema “Liberdade, Igualdade e Fraternidade” com a abstenção das bandeiras políticas e religiosas. O segredo maçônico, que de má fé e caluniosamente tem se servido os seus inimigos para fazê-la suspeita entre os espíritos cândidos ou em decadência, não é um dogma senão um procedimento, uma garantia, uma defesa necessária e legítima, porém como inevitavelmente tem sucedido com todo direito e seu dever correlativo, o preceito das reservas maçônicas já tem experimentado sua evolução nos tempos e segundo os países. A Maçonaria não tem preconceito de poderes, e nem admite em seu seio, pessoas que não tenham um mínimo de cultura que lhes permitam praticar os seus sentimentos e tenham uma profissão ou renda com que possam atender às necessidades dos seus familiares, fazer face às despesas da sociedade e socorros aos necessitados.",
              },
            ].map((item) => (
              <details
                key={item.pergunta}
                className="bg-white rounded-xl shadow-sm group"
              >
                <summary className="flex justify-between items-center p-6 cursor-pointer font-semibold text-primary list-none hover:text-gold transition-colors">
                  {item.pergunta}
                  <span className="text-gold group-open:rotate-45 transition-transform duration-200 text-xl ml-4 flex-shrink-0">
                    +
                  </span>
                </summary>
                <div className="px-6 pb-6 text-gray-600 text-sm leading-relaxed">
                  {item.resposta}
                </div>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
