import MemberAvatar from "@/components/MemberAvatar";
import { img } from "@/lib/images";
import { gobPositionsRepository } from "infra/repository";

export const metadata = {
  title: "Poder Executivo",
  description:
    "Conheça a estrutura administrativa e os dirigentes do Grande Oriente do Brasil - Piauí.",
};

export const revalidate = 60;

const CONSELHO_PRESIDENTE = "SALOMÃO CURY RAD-OKA";

const DIRETORIA_CARGOS = [
  { cargo: "Grão-Mestre Estadual", email: "graomestre@gobpi.org" },
  {
    cargo: "Grão-Mestre Estadual Adjunto",
    email: "graomestreadjunto@gobpi.org",
  },
  { cargo: "Secretário - Chefe de Gabinete", email: "gabinete@gobpi.org" },
  { cargo: "Secretário - Guarda dos Selos", email: "selos@gobpi.org" },
  {
    cargo: "Secretário - Administração e Patrimônio",
    email: "administracao@gobpi.org",
  },
  { cargo: "Secretário - Finanças", email: "financas@gobpi.org" },
  {
    cargo: "Secretário - Orientação Ritualística",
    email: "ritualistica@gobpi.org",
  },
  {
    cargo: "Secretário - Orientação Ritualística Adjunto – Adonhiramita",
    email: "ritualistica@gobpi.org",
  },
  {
    cargo: "Secretário - Orientação Ritualística Adjunto – Brasileiro",
    email: "ritualistica@gobpi.org",
  },
  {
    cargo: "Secretário - Entidades Paramaçônicas",
    email: "paramaconicas@gobpi.org",
  },
  {
    cargo: "Secretário - Interior, Transporte e Hospedagem",
    email: "interior@gobpi.org",
  },
  {
    cargo: "Secretário - Comunicação e Informática",
    email: "comunicacao@gobpi.org",
  },
  { cargo: "Secretário - Planejamento", email: "planejamento@gobpi.org" },
  {
    cargo: "Secretário - Convênios e Contratos",
    email: "convenios@gobpi.org",
  },
  {
    cargo: "Secretário - Relações Institucionais e Governamentais",
    email: "relacoes@gobpi.org",
  },
  { cargo: "Diretor do Museu do GOB-PI" },
  { cargo: "Assessor Especial do Grão-Mestrado" },
];

const CONSELHEIRO_POSITION = "Membro do Ilustre Conselho";

export default async function PoderExecutivoPage() {
  let diretoriaRows = [];
  try {
    diretoriaRows = await gobPositionsRepository.findMembersByPositions(
      DIRETORIA_CARGOS.map((c) => c.cargo),
    );
  } catch {
    // DB indisponível
  }

  let conselheiros = [];
  try {
    const rows = await gobPositionsRepository.findMembersByPositions([
      CONSELHEIRO_POSITION,
    ]);
    conselheiros = rows.map((r) => r.name);
  } catch {
    // DB indisponível
  }

  const diretoria = DIRETORIA_CARGOS.flatMap(({ cargo, email }) =>
    diretoriaRows
      .filter((row) => row.position === cargo)
      .map((row) => ({
        cargo,
        email,
        imagem: row.photo_url ? img(row.photo_url) : undefined,
        nome: row.name,
      })),
  );

  const graoMestre = diretoria.find(
    (membro) => membro.cargo === "Grão-Mestre Estadual",
  );
  const demaisDiretores = diretoria.filter(
    (membro) => membro.cargo !== "Grão-Mestre Estadual",
  );

  const meio = Math.ceil(conselheiros.length / 2);
  const colunaEsquerda = conselheiros.slice(0, meio);
  const colunaDireita = conselheiros.slice(meio);
  const linhasConselho = Array.from(
    { length: Math.max(colunaEsquerda.length, colunaDireita.length) },
    (_, i) => [colunaEsquerda[i] ?? "", colunaDireita[i] ?? ""],
  );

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

          {graoMestre && (
            <div id="grande-mestre" className="max-w-sm mx-auto mb-10">
              <div className="card p-8 text-center border-2 border-gold">
                <div className="w-24 h-24 bg-primary rounded-full overflow-hidden mx-auto mb-4 border-2 border-gold">
                  <MemberAvatar
                    src={graoMestre.imagem}
                    alt={graoMestre.nome}
                    className="w-full h-full object-cover"
                  />
                </div>
                <span className="text-xs text-gold font-semibold uppercase tracking-widest mb-2 block">
                  {graoMestre.cargo}
                </span>
                <p className="text-gray-600 text-sm">
                  {graoMestre.nome.toUpperCase()}
                </p>
                {graoMestre.email && (
                  <p className="text-gray-400 text-xs mt-auto pt-4 border-t border-gray-100">
                    {graoMestre.email}
                  </p>
                )}
              </div>
            </div>
          )}

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {demaisDiretores.map((membro, i) => (
              <div
                key={`${membro.cargo}-${i}`}
                className="card p-6 text-center flex flex-col"
              >
                <div className="w-24 h-24 bg-primary rounded-full overflow-hidden mx-auto mb-4 border-2 border-gold">
                  <MemberAvatar
                    src={membro.imagem}
                    alt={membro.nome}
                    className="w-full h-full object-cover"
                  />
                </div>
                <p className="text-xs text-gold font-semibold uppercase tracking-wide mb-1">
                  {membro.cargo}
                </p>
                <p className="text-gray-600 text-sm">
                  {membro.nome.toUpperCase()}
                </p>
                {membro.email && (
                  <p className="text-gray-400 text-xs mt-auto pt-4 border-t border-gray-100">
                    {membro.email}
                  </p>
                )}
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
                    {CONSELHO_PRESIDENTE} - Presidente
                  </th>
                </tr>
              </thead>
              <tbody>
                {linhasConselho.map(([esq, dir], i) => (
                  <tr
                    key={esq || dir || i}
                    className={i % 2 === 0 ? "bg-white" : "bg-gray-50"}
                  >
                    <td className="py-3 px-6 text-gray-700 border-r border-gray-100 w-1/2">
                      {esq.toUpperCase()}
                    </td>
                    <td className="py-3 px-6 text-gray-700 w-1/2">
                      {dir.toUpperCase()}
                    </td>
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
