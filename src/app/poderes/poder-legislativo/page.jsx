import { memberLodgesRepository, lodgesRepository } from "infra/repository";
export const metadata = {
  title: "Poder Legislativo",
  description:
    "Conheça a Poderosa Assembleia Estadual Legislativa do Grande Oriente do Brasil - Piauí.",
};

export const revalidate = 60;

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
