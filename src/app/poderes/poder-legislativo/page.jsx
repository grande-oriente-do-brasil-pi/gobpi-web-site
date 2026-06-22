import { memberLodgesRepository, lodgesRepository } from "infra/repository";
export const metadata = {
  title: "Poder Legislativo",
  description:
    "Conheça a Poderosa Assembleia Estadual Legislativa do Grande Oriente do Brasil - Piauí.",
};

const deputadosFallback = [
  { numero: "4.199", loja: "Abolição", deputado: "Francisco Mendes da Silva" },
  {
    numero: "1.630",
    loja: "Acácia Altoense",
    deputado: "Maurício de Alcantara e Silva",
  },
  {
    numero: "2.707",
    loja: "Acácia Curimataense",
    deputado: "Antônio dos Santos Valente",
  },
  {
    numero: "4.139",
    loja: "Acácia da Boa Esperança",
    deputado: "Tertuliano de Lima Ramos",
  },
  {
    numero: "3.221",
    loja: "Acácia Paulistanense",
    deputado: "Osman Ferreira Góis",
  },
  {
    numero: "1.234",
    loja: "Acácia Teresinense",
    deputado: "Marcos Aurélio de Freitas Teixeira",
  },
  {
    numero: "2.148",
    loja: "Acácia Teresinense II",
    deputado: "Marcos Antônio de Oliveira",
  },
  {
    numero: "2.782",
    loja: "Adonhiram",
    deputado: "Emerson Carvalho Lima Júnior",
  },
  {
    numero: "2.139",
    loja: "Álvaro Mendes",
    deputado: "Carlos Henrique Teixeira Moretz-Sohn",
  },
  {
    numero: "4.491",
    loja: "Arte Real Picoense",
    deputado: "Antônio José Teixeira",
  },
  {
    numero: "2.176",
    loja: "Augusto de Castro",
    deputado: "Raimundo Tomaz da Costa Filho",
  },
  { numero: "135", loja: "Caridade II", deputado: "Agnaldo Virginio de Sousa" },
  {
    numero: "4.457",
    loja: "Cavaleiros da Arte Real",
    deputado: "Norberto Ângelo Pereira Neto",
  },
  {
    numero: "4.676",
    loja: "Cavaleiros de Aço",
    deputado: "Wildson Rufino de Carvalho",
  },
  {
    numero: "4.544",
    loja: "Cavaleiros do Delta",
    deputado: "Fares José Lima de Morais",
  },
  {
    numero: "2.052",
    loja: "Cavalheiros do Piauí",
    deputado: "Antônio Raimundo Portela Leal",
  },
  {
    numero: "4.593",
    loja: "Chapada do Corisco",
    deputado: "Adalberto Evangelsita de Sousa",
  },
  {
    numero: "4.140",
    loja: "Conselheiro Saraiva",
    deputado: "Carlos Alberto de Azevedo Melo",
  },
  {
    numero: "1.306",
    loja: "Cruzeiro do Sul V",
    deputado: "Laurindo de Sousa Britto Junior",
  },
  {
    numero: "3.466",
    loja: "Delta do Rio Parnaíba",
    deputado: "Carlos Luis Ribeiro dos Santos",
  },
  {
    numero: "4.629",
    loja: "Esperança e Virtude",
    deputado: "José de Sousa Moura",
  },
  {
    numero: "2.071",
    loja: "Estrela Aguabranquense",
    deputado: "Francisco de Assis da Silva Mendonça",
  },
  {
    numero: "4.378",
    loja: "Estrela de Castelo",
    deputado: "Francisco de Pinho Pereira",
  },
  {
    numero: "4.114",
    loja: "Estrela de Nazária",
    deputado: "Adriano Kleiton de Carvalho Barbosa",
  },
  {
    numero: "4.634",
    loja: "Eurípedes Barbosa",
    deputado: "Dirceu Iglesias Cabral Filho",
  },
  {
    numero: "4.381",
    loja: "Filha do Sol do Equador",
    deputado: "Handerson de Deus Carvalho",
  },
  {
    numero: "4.377",
    loja: "Força e União Alegretense",
    deputado: "Francisco da Silva Bezerra",
  },
  {
    numero: "3.637",
    loja: "Francisco das Chagas P. Vieira – Ir. Chaguinha",
    deputado: "João Araújo dos Matírios Moura Fé",
  },
  {
    numero: "1.605",
    loja: "Fraternidade Campomaiorense",
    deputado: "Josino Gomes de Oliviera",
  },
  {
    numero: "0.840",
    loja: "Fraternidade Parnaibana",
    deputado: "Michell Barros de Morais",
  },
  {
    numero: "2.173",
    loja: "Fraternidade Piracuruquense",
    deputado: "Gilberto de Melo Escórcio",
  },
  {
    numero: "3.439",
    loja: "Fraternidade Piripiriense",
    deputado: "Nivaldo Ribeiro Filho",
  },
  {
    numero: "3.401",
    loja: "Fraternidade Teresinense",
    deputado: "Valdinan Ribeiro Soares",
  },
  {
    numero: "4.591",
    loja: "Grande Mestre Alberto Mansur",
    deputado: "Márcio Rodrigo Silva dos Santos",
  },
  {
    numero: "3.917",
    loja: "Heróis da Pátria",
    deputado: "Alrandy Cleston Silva Cruz",
  },
  {
    numero: "3.069",
    loja: "Hiram Abib",
    deputado: "Francisco Hércules Silva Bezerra",
  },
  {
    numero: "865",
    loja: "Igualdade Florianense",
    deputado: "Raimundo José da Costa Guarita",
  },
  {
    numero: "1.837",
    loja: "Igualdade Uruçuiense",
    deputado: "Pedro Aurélio de Carvalho Gaspar",
  },
  { numero: "4.540", loja: "Irmão Augusto Nogueira Paranaguá", deputado: "" },
  {
    numero: "4.543",
    loja: "Irmão Cíciero Veloso",
    deputado: "José Ataíde Tôrres Costa Filho",
  },
  {
    numero: "4.548",
    loja: "Irmão José Ribeiro Mendes",
    deputado: "Wellington Alexandre Lira",
  },
  {
    numero: "1.944",
    loja: "Irmãos Unidos Vale do Gurguéia",
    deputado: "Gustavo Alves Pereira",
  },
  {
    numero: "2.725",
    loja: "João Noleto",
    deputado: "Francisco de Assis Cardoso Lima",
  },
  { numero: "4.580", loja: "José Bertino", deputado: "João Holanda Neto" },
  {
    numero: "1.314",
    loja: "Liberdade Teresinense",
    deputado: "Wilmar de Paiva Vasconcelos Júnior",
  },
  {
    numero: "4.573",
    loja: "Luz e Saber Sanjoanense",
    deputado: "João Almeida Filho da Silva",
  },
  {
    numero: "2.486",
    loja: "Luz, Amor e União",
    deputado: "Luís Miguel de Moraes",
  },
  {
    numero: "1.871",
    loja: "Matias Olimpio",
    deputado: "Luis Sabino da Silva Filho",
  },
  {
    numero: "4.246",
    loja: "Mestre Chico Abílio",
    deputado: "Francisco Edilson de Sousa",
  },
  { numero: "4.276", loja: "Monteiro Lobato", deputado: "" },
  {
    numero: "3.331",
    loja: "Mundinho Almeida",
    deputado: "Antônio da Costa Veloso Filho",
  },
  {
    numero: "3.090",
    loja: "Nódgi Nogueira",
    deputado: "Edgar Siqueira de Carvalho",
  },
  {
    numero: "4.376",
    loja: "Odeon Batista",
    deputado: "Raimundo Nonato Borges da Silva",
  },
  {
    numero: "4.256",
    loja: "Princesa do Sul",
    deputado: "Magno Pires Alves Neto",
  },
  {
    numero: "3.275",
    loja: "Profº Oscar Cavalcante",
    deputado: "José Almeida de Sousa",
  },
  {
    numero: "1.616",
    loja: "Raul Serrano",
    deputado: "Dalton Araújo de Sampaio",
  },
  {
    numero: "4.486",
    loja: "Sabedoria e Freternidade Marcolandense",
    deputado: "José Alberto Lemos Duarte",
  },
  {
    numero: "1.737",
    loja: "Segredo Força e União Cantoense",
    deputado: "Yuri Pimentel e Valente",
  },
  {
    numero: "1.571",
    loja: "Segredo Força e União Picoense",
    deputado: "Luis Henrique Carvalho Moura Barros",
  },
  {
    numero: "3.044",
    loja: "Tabelião Manoel Isaac Teixeira",
    deputado: "Pedro Antônio da Silva",
  },
  { numero: "4.458", loja: "Templários", deputado: "Luiz Carlos Santos Silva" },
  {
    numero: "1.367",
    loja: "União Dr. Jacob Gayoso",
    deputado: "Leonildo Aragão Gomes",
  },
  {
    numero: "2.063",
    loja: "União e Caridade Sanjoanense",
    deputado: "Honofre Rodrigues Neto",
  },
  {
    numero: "2.272",
    loja: "União Maçônica Raimundo Esmero",
    deputado: "Benedito Antão de Sousa Sobrinho",
  },
  {
    numero: "3.224",
    loja: "Vale do Anajá",
    deputado: "Érico Eduardo Alves Pereira",
  },
  {
    numero: "2.935",
    loja: "Vicente Luiz Ferreira",
    deputado: "Rubens Ferreira Lopes",
  },
];

export default async function PoderLegislativoPage() {
  let deputados = [];
  try {
    deputados = await memberLodgesRepository.findAllEstadualDeputies();
  } catch {
    // DB indisponível
  }

  let lodges = [];
  try {
    lodges = await lodgesRepository.getAll();
  } catch {
    // DB indisponível
  }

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
            Poder Legislativo
          </h1>
          <p className="text-gray-300 text-lg">
            Poderosa Assembleia Estadual Legislativa do Grande Oriente do Brasil
            - Piauí.
          </p>
        </div>
      </div>

      <section className="py-20 bg-white">
        <div className="max-w-5xl mx-auto px-4">
          <div className="text-center mb-10">
            <p className="text-gold text-sm font-semibold uppercase tracking-[0.2em] mb-3">
              Legislativo
            </p>
            <h2 className="section-title">
              Poderosa Assembleia Estadual Legislativa – PAEL
            </h2>
            <div className="section-divider mx-auto" />
          </div>

          <div className="overflow-hidden rounded-xl border border-gray-200 shadow-sm">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-primary">
                  <th
                    colSpan={3}
                    className="py-4 px-6 text-center font-serif font-bold text-gold tracking-wide"
                  >
                    Presidente: Adriano Kleiton de Carvalho Barbosa
                  </th>
                </tr>
                <tr className="bg-primary/80 text-white text-xs uppercase tracking-wider">
                  <th className="py-2 px-4 text-left w-20">N°</th>
                  <th className="py-2 px-4 text-left">Loja</th>
                  <th className="py-2 px-4 text-left">Deputado</th>
                </tr>
              </thead>
              <tbody>
                {lodges.map((lodge, i) => (
                  <tr
                    key={lodge.id}
                    className={i % 2 === 0 ? "bg-white" : "bg-gray-50"}
                  >
                    <td className="py-3 px-4 text-gold font-semibold font-mono text-xs">
                      {lodge.id.toString().padStart(4, "0")}
                    </td>
                    <td className="py-3 px-4 text-gray-700 border-r border-gray-100">
                      {lodge.name}
                    </td>
                    <td className="py-3 px-4 text-gray-600">
                      {deputados.find((d) => d.lodge_id === lodge.id)?.name ? (
                        deputados.find((d) => d.lodge_id === lodge.id).name
                      ) : (
                        <span className="text-gray-300 italic">A informar</span>
                      )}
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
