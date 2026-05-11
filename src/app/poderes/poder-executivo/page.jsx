import MemberAvatar from "@/components/MemberAvatar";

export const metadata = {
  title: "Poder Executivo",
  description:
    "Conheça a estrutura administrativa e os dirigentes do Grande Oriente do Brasil - Piauí.",
};

const diretoria = [
  {
    cargo: "Grão-Mestre Estadual",
    nome: "FRANCISCO VALDECI DE SOUSA CAVALCANTE",
    email: "graomestre@goepi.org.br",
    imagem: "/images/gob/grao-mestre.png",
  },
  {
    cargo: "Grão-Mestre Estadual Adjunto",
    nome: "SALOMÃO CURY RAD-OKA",
    email: "graomestreadjunto@goepi.org.br",
    imagem: "/images/gob/grao-mestre-adjunto.png",
  },
  {
    cargo: "Secretário - Chefe de Gabinete",
    nome: "DALTON ARAÚJO DE SAMPAIO",
    email: "gabinete@goepi.org.br",
    imagem: "/images/gob/secretario-chefe-gabinete.png",
  },
  {
    cargo: "Secretário - Guarda dos Selos",
    nome: "PAULO FERREIRA DOS SANTOS",
    email: "selos@goepi.org.br",
    imagem: "/images/gob/secretario-guarda-selos.png",
  },
  {
    cargo: "Secretário - Administração e Patrimônio",
    nome: "FRANCISCO PEREIRA DA SILVA ",
    email: "administracao@goepi.org.br",
    imagem: "/images/gob/secretario-administracao-patrimonio.png",
  },
  {
    cargo: "Secretário - Finanças",
    nome: "LUIZ GONSAGA MARQUES DE MELO ",
    email: "financas@goepi.org.br",
    imagem: "/images/gob/secretario-financas.png",
  },
  {
    cargo: "Secretário - Orientação Ritualística",
    nome: "ANTONINO RODRIGUES NETO",
    email: "ritualistica@goepi.org.br",
    imagem: "/images/gob/secretario-ritualistica.png",
  },
  {
    cargo: "Secretário - Orientação Ritualística Adjunto – Adonhiramita",
    nome: "JOAQUIM BARROSO FILHO",
    email: "ritualistica@goepi.org.br",
    imagem: "/images/gob/secretario-ritualistica-adon.png",
  },
  {
    cargo: "Secretário - Orientação Ritualística Adjunto – Brasileiro",
    nome: "WASLLEY LEANDRO MOURA FREITAS",
    email: "ritualistica@goepi.org.br",
    imagem: "/images/gob/secretario-ritualistica-br.png",
  },
  {
    cargo: "Secretário - Entidades Paramaçônicas",
    nome: "SERGIO MOURA DE OLIVEIRA",
    email: "paramaconicas@goepi.org.br",
    imagem: "/images/gob/secretario-entidades.png",
  },
  {
    cargo: "Secretário - do Interior, Transporte e Hospedagem",
    nome: "JEAN SYDNEY PEREIRA MACEDO DE ALMEIDA",
    email: "interior@goepi.org.br",
    imagem: "/images/gob/secretario-interior.png",
  },
  {
    cargo: "Secretário - Comunicação e Informática",
    nome: "DANNILO NEIVA DE CARVALHO",
    email: "comunicacao@goepi.org.br",
    imagem: "/images/gob/secretario-comunicacao-informatica.png",
  },
  {
    cargo: "Secretário - Planejamento",
    nome: "WALTERWILSON CARVALHO LEITE",
    email: "planejamento@goepi.org.br",
    imagem: "/images/gob/secretario-planejamento.png",
  },
  {
    cargo: "Diretor de Convênios e Contratos",
    nome: "DANIEL GONÇALVES GUIMARÃES",
    email: "convenios@goepi.org.br",
    imagem: "/images/gob/diretor-convenios.png",
  },
  {
    cargo: "Secretário - Relações Institucionais e Governamentais",
    nome: "HERMÓGENES ALVES DE OLIVEIRA NETO",
    imagem: "/images/gob/secretario-relacoes-institucionais-governamentais.png",
  },
  {
    cargo: "Diretor do Museu do GOB-PI",
    nome: "PERICLES LUIZ CANDEIRA BARROS",
    imagem: "/images/gob/diretor-museu.png",
  },
  {
    cargo: "Assessor Especial do Grão-Mestrado",
    nome: "GABRIEL DIAS LUZ",
    imagem: "/images/gob/assessor-especial.png",
  },
  {
    cargo: "Assessor Especial do Grão-Mestrado",
    nome: "JOAQUIM RODRIGO MAIA FERREIRA DE CARVALHO",
    imagem: "/images/gob/assessor-especial.png",
  },
];

const orgaos = [
  {
    nome: "Grão-Mestrado",
    descricao:
      "Órgão máximo de direção do GOB-PI, composto pelo Grão-Mestre e seus adjuntos, responsável pela condução da Potência.",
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
            Poderes
          </p>
          <h1 className="text-white font-serif text-5xl font-bold mb-4">
            Poder Executivo
          </h1>
          <p className="text-gray-300 text-lg">
            Conheça a estrutura administrativa e os dirigentes do Grande Oriente
            do Brasil - Piauí.
          </p>
        </div>
      </div>

      <section id="diretoria" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-12">
            <p className="text-gold text-sm font-semibold uppercase tracking-[0.2em] mb-3">
              Gestão Atual
            </p>
            <h2 className="section-title">Grão-Mestre e Diretoria</h2>
            <div className="section-divider mx-auto" />
            <p className="text-gray-600 max-w-2xl mx-auto">
              A diretoria do GOB-PI é eleita periodicamente pelos membros das
              lojas filiadas e conduz a Potência com base nos princípios
              maçônicos.
            </p>
          </div>

          <div id="grande-mestre" className="max-w-sm mx-auto mb-10">
            <div className="card p-8 text-center border-2 border-gold">
              <div className="w-24 h-24 bg-primary rounded-full overflow-hidden mx-auto mb-4 border-2 border-gold">
                <MemberAvatar
                  src={diretoria[0].imagem}
                  alt={diretoria[0].nome}
                  className="w-full h-full object-cover"
                />
              </div>
              <span className="text-xs text-gold font-semibold uppercase tracking-widest mb-2 block">
                {diretoria[0].cargo}
              </span>
              <p className="text-gray-600 text-sm">{diretoria[0].nome}</p>
              <p className="text-gray-400 text-xs mt-auto pt-4 border-t border-gray-100">
                {diretoria[0].email}
              </p>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {diretoria.slice(1).map((membro) => (
              <div
                key={membro.cargo}
                className="card p-6 text-center flex flex-col"
              >
                <div className="w-20 h-20 bg-primary rounded-full overflow-hidden mx-auto mb-4 border-2 border-gold">
                  <MemberAvatar
                    src={membro.imagem}
                    alt={membro.nome}
                    className="w-full h-full object-cover"
                  />
                </div>
                <p className="text-xs text-gold font-semibold uppercase tracking-wide mb-1">
                  {membro.cargo}
                </p>
                <p className="text-gray-600 text-sm">{membro.nome}</p>
                <p className="text-gray-400 text-xs mt-auto pt-4 border-t border-gray-100">
                  {membro.email}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="conselho" className="py-20 bg-cream">
        <div className="max-w-5xl mx-auto px-4">
          <div className="text-center mb-10">
            <p className="text-gold text-sm font-semibold uppercase tracking-[0.2em] mb-3">
              Governança
            </p>
            <h2 className="section-title">
              Ilustre Conselho Estadual da Ordem
            </h2>
            <div className="section-divider mx-auto" />
          </div>

          <div className="overflow-hidden rounded-xl border border-gray-200 shadow-sm">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-primary">
                  <th
                    colSpan={2}
                    className="py-4 px-6 text-center font-serif font-bold text-gold tracking-wide"
                  >
                    SALOMÃO CURY RAD-OKA — Presidente
                  </th>
                </tr>
              </thead>
              <tbody>
                {[
                  ["ADÃO RIBEIRO DUARTE", "JOSÉ VALENTIM PEREIRA DA ROCHA"],
                  [
                    "ANTONIO CARLOS BATISTA FILHO",
                    "LAURISMAR PEREIRA DE OLIVEIRA",
                  ],
                  ["ANTONIO WANDERLEY LEAL BRITO", "LUCÍDIO BESERRA PRIMO"],
                  ["ARIDERSON ALVES MOURA", "LUÍS CARLOS MEIRELES DA TRINDADE"],
                  ["BENTO LUIZ RIBEIRO", "LUIZ JOAQUIM FONSECA MARINHO FILHO"],
                  ["CARLOS LUSTOSA FILHO", "MAURÍCIO PEREIRA LIMA"],
                  [
                    "DOMINGOS JOSÉ DE CARVALHO",
                    "MAXWELL WESTERSON MATOS FRANCO",
                  ],
                  [
                    "FRANCISCO DAS CHAGAS DE SOUSA",
                    "PAULO DARCY DOS SANTOS FONTENELLE DE ARAÚJO",
                  ],
                  ["FRANCISCO PEDRO FÉLIX", "PAULO RAIMUNDO MACHADO VALE"],
                  ["GABRIEL CLAUDINO NETO", "PAULO ROMERO DE LIMA"],
                  ["GILDOMAR DA SILVA LIMA", "RAIMUNDO FRANCISCO VIEIRA"],
                  [
                    "JAIRO OLIVEIRA CAVALCANTE",
                    "RAIMUNDO NONATO PINHEIRO DE ALMEIDA",
                  ],
                  [
                    "JAYLSON FABIANH LOPES CAMPELO",
                    "RICARDO JOSÉ DE CASTRO BARBOSA",
                  ],
                  ["JOAQUIM ANTONIO DE AMORIM NETO", "ROBERTO BUSATTO"],
                  [
                    "JOSÉ GIOVANNI DE MORAIS FORTES C. BRANCO",
                    "SALOMÃO ARAÚJO FILHO",
                  ],
                  ["JOSÉ JAMES GOMES PEREIRA", "WALTER LEAL DE MOURA"],
                ].map(([esq, dir], i) => (
                  <tr
                    key={esq}
                    className={i % 2 === 0 ? "bg-white" : "bg-gray-50"}
                  >
                    <td className="py-3 px-6 text-gray-700 border-r border-gray-100 w-1/2">
                      {esq}
                    </td>
                    <td className="py-3 px-6 text-gray-700 w-1/2">{dir}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </>
  );
}
