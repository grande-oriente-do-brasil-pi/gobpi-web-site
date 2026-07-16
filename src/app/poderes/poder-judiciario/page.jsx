export const metadata = {
  title: "Poder Judiciário",
  description:
    "Conheça o Poder Judiciário do Grande Oriente do Brasil - Piauí.",
};

const tribunais = [
  {
    nome: "Tribunal de Justiça",
    presidente: "FERNANDO DO NASCIMENTO ROCHA",
    vicePresidente: "",
    membros: [
      "FRANCISCO JOÃO DAMASCENO ",
      "JOSÉ ELMAR DE MELO CARVALHO",
      "MARCIO CAMARGO MATOS",
      "MAURÍCIO MACHADO QUEIROZ RIBEIRO",
      "SEBASTIÃO FORTUNADO DE ARAÚJO",
      "THIAGO EDIRSANDRO ALBUQUERQUE NORMANDO",
    ],
  },
  {
    nome: "Tribunal Eleitoral",
    presidente: "RONALDO EVANGELISTA CALAND",
    vicePresidente: "LEONARDO DE ARAÚJO ANDRADE",
    membros: [
      "ADOMAR FEITOSA DOS SANTOS",
      "FRANCISCO JOÃO DAMASCENO HÉLIO DE SANTANA FRANCO JÚNIOR",
      "JAIRO SANTOS DE OLIVEIRA",
      "LUCAS DE BRITO MYERS",
      "ROBERTO RODRIGUES VALE",
    ],
  },
];

const tribunalDeContas = [
  "PHILIPPE SALHA",
  "EMANUEL DO BONFIM VELOSO",
  "FRANCISCO SOARES CAMPELO FILHO",
  "GIOVANE MADEIRA MARTINS MOURA",
  "JOACY DOS SANTOS ALVES",
  "RODRIGO JOSÉ DA SILVA",
  "GLAVIDSON DOTHAVIO CARRACAS PASSOS",
  "VALENTINO GADELHA CAMPOS",
  "RANIEL CESIL DA SILVA",
];

export default function PoderJudiciarioPage() {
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
            Poder Judiciário
          </h1>
          <p className="text-gray-300 text-lg">
            Tribunais e órgãos judiciários do Grande Oriente do Brasil - Piauí.
          </p>
        </div>
      </div>

      {/* Tribunais de Justiça e Eleitoral */}
      <section className="py-20 bg-white">
        <div className="max-w-5xl mx-auto px-4">
          <div className="text-center mb-10">
            <p className="text-gold text-sm font-semibold uppercase tracking-[0.2em] mb-3">
              Judiciário
            </p>
            <h2 className="section-title">Tribunais</h2>
            <div className="section-divider mx-auto" />
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            {tribunais.map((t) => (
              <div
                key={t.nome}
                className="overflow-hidden rounded-xl border border-gray-200 shadow-sm"
              >
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-primary">
                      <th
                        colSpan={2}
                        className="py-4 px-6 text-center font-serif font-bold text-gold tracking-wide"
                      >
                        {t.nome}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="bg-white border-b border-gray-100">
                      <td className="py-3 px-5 text-xs text-gold font-semibold uppercase tracking-wide w-16">
                        Pres.
                      </td>
                      <td className="py-3 px-5 text-gray-700 font-medium">
                        {t.presidente}
                      </td>
                    </tr>
                    <tr className="bg-gray-50 border-b border-gray-100">
                      <td className="py-3 px-5 text-xs text-gold font-semibold uppercase tracking-wide">
                        Vice
                      </td>
                      <td className="py-3 px-5 text-gray-700">
                        {t.vicePresidente}
                      </td>
                    </tr>
                    <tr className="bg-primary/5">
                      <td
                        colSpan={2}
                        className="py-2 px-5 text-xs text-primary font-semibold uppercase tracking-wide"
                      >
                        Juízes Membros
                      </td>
                    </tr>
                    {t.membros.map((m, i) => (
                      <tr
                        key={m}
                        className={i % 2 === 0 ? "bg-white" : "bg-gray-50"}
                      >
                        <td colSpan={2} className="py-3 px-5 text-gray-600">
                          {m}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Tribunal de Contas */}
      <section className="py-16 bg-cream">
        <div className="max-w-3xl mx-auto px-4">
          <div className="text-center mb-8">
            <p className="text-gold text-sm font-semibold uppercase tracking-[0.2em] mb-3">
              Fiscalização
            </p>
            <h2 className="section-title">Tribunal de Contas</h2>
            <div className="section-divider mx-auto" />
          </div>

          <div className="overflow-hidden rounded-xl border border-gray-200 shadow-sm">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-primary">
                  <th className="py-4 px-6 text-center font-serif font-bold text-gold tracking-wide">
                    Membros
                  </th>
                </tr>
              </thead>
              <tbody>
                {tribunalDeContas.map((m, i) => (
                  <tr
                    key={m}
                    className={i % 2 === 0 ? "bg-white" : "bg-gray-50"}
                  >
                    <td className="py-3 px-6 text-gray-700">{m}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Ministério Público */}
      <section className="py-16 bg-white">
        <div className="max-w-3xl mx-auto px-4">
          <div className="text-center mb-8">
            <p className="text-gold text-sm font-semibold uppercase tracking-[0.2em] mb-3">
              Ministério Público
            </p>
            <h2 className="section-title">Ministério Público</h2>
            <div className="section-divider mx-auto" />
          </div>

          <div className="overflow-hidden rounded-xl border border-gray-200 shadow-sm">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-primary">
                  <th className="py-4 px-6 text-center font-serif font-bold text-gold tracking-wide">
                    Procurador Estadual
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr className="bg-white">
                  <td className="py-4 px-6 text-gray-700 text-center font-medium">
                    MARCELO TEIXEIRA BONFIM
                  </td>
                </tr>
              </tbody>
              <thead>
                <tr className="bg-primary">
                  <th className="py-4 px-6 text-center font-serif font-bold text-gold tracking-wide">
                    Subprocurador Estadual
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr className="bg-white">
                  <td className="py-4 px-6 text-gray-700 text-center font-medium">
                    FÁBIO LEAL DA SILVA VIANA
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </>
  );
}
