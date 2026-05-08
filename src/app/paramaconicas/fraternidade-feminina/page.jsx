import Link from "next/link";

export const metadata = {
  title: "Fraternidade Feminina",
  description:
    "Conheça a Fraternidade Feminina do Grande Oriente do Brasil – Piauí.",
};

const diretoria = [
  {
    cargo: "Presidente",
    nome: "Rosângela Brandão Cavalcante",
    imagem: "/images/fraternidade/presidente.png",
  },
  {
    cargo: "Vice-Presidente (PRESIDENTE EM EXERCÍCIO)",
    nome: "Márcia Sampaio",
    imagem: "/images/fraternidade/vice-presidente.png",
  },
  {
    cargo: "Secretária",
    nome: "Janaina Mauriz Lopes Feitoza",
    imagem: "/images/fraternidade/secretaria.png",
  },
  {
    cargo: "Diretora Financeira",
    nome: "Loana Amorim Sá Coelho",
    imagem: "/images/fraternidade/diretora-financeira.png",
  },
  {
    cargo: "Primeira Oradora",
    nome: "Carolina de Carvalho Bezerra",
    imagem: "/images/fraternidade/primeira-oradora.png",
  },
  {
    cargo: "Diretora Socio-Cultural",
    nome: "Iara Fernanda Victor Alencar Eulálio",
    imagem: "/images/fraternidade/diretora-socio-cultural.png",
  },
];

export default function FraternidadeFemininaPage() {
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
            Fraternidade Feminina
          </h1>
          <p className="text-gray-300 text-lg">
            Onde a luz encontra a sabedoria feminina.
          </p>
        </div>
      </div>

      {/* História */}
      <section className="py-16 bg-white">
        <div className="max-w-4xl mx-auto px-4">
          <p className="text-gold text-sm font-semibold uppercase tracking-[0.2em] mb-3">
            História
          </p>
          <h2 className="section-title">Sobre a Fraternidade</h2>
          <div className="section-divider" />
          <p className="text-gray-500 italic text-sm text-justify mb-4">
            A Fraternidade Feminina Cruzeiro do Sul é uma Associação Civil
            Paramaçônica Feminina não iniciática, sem fins lucrativos, formada
            por mulheres de Maçons, assim consideradas aquelas com eles
            civilmente casadas, ou que com eles mantenham união estável. Também
            serão admitidas como fraternas, mães, viúvas, irmãs, filhas, e
            outras familiares de Maçons do GOB, tais como: enteadas, cunhadas,
            sogras, sobrinhas, tias, primas, avós e netas, todas maiores de 18
            anos de idade, além de antigas integrantes da Ação Paramaçônica
            Juvenil (APJ), Filhas de Jó Internacional, Meninas Arco Iris que
            destas tenham se desligado em função da idade. As mulheres, esposas
            de maçons pertencentes às potencias regulares e com tratado com o
            GOB, poderão ser filiadas, após sindicância. As mulheres de
            convivência das fraternas que tenham notável saber e perfil para
            desenvolver atividades da Fraternidade Feminina Cruzeiro do Sul,
            poderão ser filiadas como fraternas, após sindicância.
          </p>
          <p className="text-gray-500 italic text-sm text-justify mb-4">
            Está sob a tutela administrativa da Secretaria Geral de Entidades
            Paramaçônicas e vinculada diretamente a uma ou mais Lojas maçônicas
            da Federação (art. 137, §1° da Constituição do Grande Oriente do
            Brasil). A presença da mulher na Loja Maçônica fortalece a
            Fraternidade e conscientiza os maçons do seu papel na educação, na
            união e na ambiência cristã. Sua presença na Loja a torna mais
            alegre, mais pacífica e com mais integração. É importante salientar
            que o SUCESSO das “ENTIDADES PARAMAÇÔNICAS”, especialmente das
            FRATERNIDADES FEMINIAS, FILHAS DE JÓ e ORDEM DEMOLAY nas Lojas, será
            o SUCESSO da gestão do Grande Oriente Estadual e Distrital.
          </p>
        </div>
      </section>

      {/* Gestão */}
      <section className="py-16 bg-cream">
        <div className="max-w-4xl mx-auto px-4">
          <p className="text-gold text-sm font-semibold uppercase tracking-[0.2em] mb-3">
            Gestão
          </p>
          <h2 className="section-title">Diretoria FRAFEM/PI</h2>
          <div className="section-divider" />
          <div className="grid sm:grid-cols-2 gap-6">
            {diretoria.map((membro, i) => (
              <div
                key={`${membro.cargo}-${i}`}
                className="bg-white rounded-xl p-5 shadow-sm border-l-4 border-gold"
              >
                <div
                  className="w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-4 border-4 border-gold overflow-hidden"
                  style={{
                    background:
                      "repeating-linear-gradient(45deg, #000 0px, #000 2px, #fff 2px, #fff 10px)",
                  }}
                >
                  <img
                    src={membro.imagem}
                    alt={membro.nome}
                    className="w-full h-full object-cover"
                  />
                </div>
                <p className="text-xs text-gold font-semibold uppercase tracking-wide mb-1">
                  {membro.cargo}
                </p>
                <p className="text-primary font-medium">{membro.nome}</p>
              </div>
            ))}
          </div>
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
