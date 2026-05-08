import Link from "next/link";
import lodgesRepository from "infra/repository/lodges.js";
import LodgeSearch from "@/components/LodgeSearch";

export const metadata = {
  title: "Lojas Jurisdicionadas",
  description:
    "Conheça as lojas simbólicas filiadas ao Grande Oriente do Brasil - Piauí.",
};

export default async function LojasPage() {
  let lodges = [];
  try {
    lodges = await lodgesRepository.getAll();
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
            Jurisdição GOB-PI
          </p>
          <h1 className="text-white font-serif text-5xl font-bold mb-4">
            Lojas Jurisdicionadas
          </h1>
          <p className="text-gray-300 text-lg">
            Conheça as lojas simbólicas filiadas ao Grande Oriente do Brasil -
            Piauí.
          </p>
        </div>
      </div>

      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4">
          {lodges.length === 0 ? (
            <div className="text-center py-20 text-gray-400">
              <p className="text-lg">
                Nenhuma loja encontrada no banco de dados.
              </p>
            </div>
          ) : (
            <LodgeSearch lodges={lodges} />
          )}
        </div>
      </section>
    </>
  );
}
