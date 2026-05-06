import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export const metadata: Metadata = {
  title: "Maçonaria",
  description:
    "Entenda o que é a Maçonaria, seus princípios, história, como se tornar um maçom e as lojas filiadas ao GOB-PI no Piauí.",
};

const graus = [
  {
    numero: "1º",
    nome: "Aprendiz",
    descricao:
      "O candidato iniciado aprende os primeiros ensinamentos simbólicos e começa sua jornada de autoconhecimento.",
  },
  {
    numero: "2º",
    nome: "Companheiro",
    descricao:
      "Amplia seu conhecimento dos símbolos e ferramentas maçônicas, desenvolvendo suas virtudes.",
  },
  {
    numero: "3º",
    nome: "Mestre",
    descricao:
      "Alcança a plenitude do grau simbólico, compreendendo os grandes mistérios e responsabilidades da Ordem.",
  },
];

const lojas = [
  {
    nome: "Loja Teresina",
    numero: "001",
    cidade: "Teresina",
    fundacao: "1978",
  },
  {
    nome: "Loja Fraternidade Piauiense",
    numero: "012",
    cidade: "Teresina",
    fundacao: "1983",
  },
  {
    nome: "Loja Eurípedes Barbosa Nunes",
    numero: "025",
    cidade: "Teresina",
    fundacao: "2000",
  },
  {
    nome: "Loja União e Progresso",
    numero: "007",
    cidade: "Parnaíba",
    fundacao: "1981",
  },
  {
    nome: "Loja Luz do Saber",
    numero: "018",
    cidade: "Floriano",
    fundacao: "1990",
  },
  {
    nome: "Loja Bom Jesus da Esperança",
    numero: "031",
    cidade: "Bom Jesus",
    fundacao: "2005",
  },
];

export default function MaconariaPage() {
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

      {/* Breadcrumb */}
      <div className="bg-gray-50 py-3 border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 text-sm text-gray-500">
          <Link href="/" className="hover:text-gold transition-colors">
            Home
          </Link>
          <span className="mx-2">›</span>
          <span className="text-primary font-medium">Maçonaria</span>
        </div>
      </div>

      {/* O que é */}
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
                  Seus membros, chamados de Maçons ou Franc-Maçons, se
                  comprometem a trabalhar pelo aperfeiçoamento de si mesmos e a
                  contribuir para o bem da humanidade, praticando a beneficência
                  e auxiliando os irmãos em necessidade.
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

      {/* Principios e Valores */}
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
                  "A Maçonaria defende a liberdade de pensamento, consciência e expressão. Cada maçom é livre para professار sua fé e suas crenças políticas, desde que respeite o direito dos outros.",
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

      {/* Graus */}
      <section id="graus" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-12">
            <p className="text-gold text-sm font-semibold uppercase tracking-[0.2em] mb-3">
              Iniciação
            </p>
            <h2 className="section-title">Graus Maçônicos</h2>
            <div className="section-divider mx-auto" />
            <p className="text-gray-600 max-w-2xl mx-auto">
              Na Maçonaria Simbólica, sob o rito Escocês Antigo e Aceito ou
              outros ritos, existem três graus fundamentais que formam a base do
              aprendizado maçônico.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {graus.map((grau) => (
              <div key={grau.nome} className="text-center">
                <div className="w-20 h-20 rounded-full bg-primary flex items-center justify-center mx-auto mb-4 border-4 border-gold">
                  <span className="text-gold font-serif font-bold text-xl">
                    {grau.numero}
                  </span>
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

      {/* Como ser */}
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
                  moral. A candidatura é então avaliada pela loja, que vota
                  secretamente sobre a admissão.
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

      {/* Lojas */}
      <section id="lojas" className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-12">
            <p className="text-gold text-sm font-semibold uppercase tracking-[0.2em] mb-3">
              Jurisdição
            </p>
            <h2 className="section-title">Lojas Filiadas</h2>
            <div className="section-divider mx-auto" />
            <p className="text-gray-600 max-w-2xl mx-auto">
              O GOB-PI congrega mais de 40 lojas simbólicas espalhadas por todo
              o Piauí. Abaixo, algumas das lojas filiadas à nossa jurisdição.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {lojas.map((loja) => (
              <div key={loja.numero} className="card p-6">
                <div className="flex items-start justify-between mb-3">
                  <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
                    <span className="text-gold font-serif font-bold text-sm">
                      {loja.numero}
                    </span>
                  </div>
                  <span className="text-xs text-gray-400">
                    Fundada em {loja.fundacao}
                  </span>
                </div>
                <h3 className="font-serif font-bold text-primary mb-1">
                  Loja {loja.nome}
                </h3>
                <p className="text-gray-500 text-sm">📍 {loja.cidade} - PI</p>
              </div>
            ))}
          </div>
          <p className="text-center text-gray-500 text-sm mt-8">
            E mais de 34 outras lojas em todo o estado do Piauí.
          </p>
        </div>
      </section>
    </>
  );
}
