import Link from "next/link";

export const metadata = {
  title: "Grupo Beneficente",
  description:
    "Conheça o Grupo Beneficente filiado ao Grande Oriente do Brasil - Piauí.",
};

export default function GrupoBeneficentePage() {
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
            Grupo Beneficente
          </h1>
          <p className="text-gray-300 text-lg">
            Solidariedade e caridade em prol da sociedade piauiense.
          </p>
        </div>
      </div>

      <div className="bg-gray-50 py-3 border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 text-sm text-gray-500">
          <Link href="/" className="hover:text-gold transition-colors">
            Home
          </Link>
          <span className="mx-2">›</span>
          <Link
            href="/paramaconicas"
            className="hover:text-gold transition-colors"
          >
            Paramaçônicas
          </Link>
          <span className="mx-2">›</span>
          <span className="text-primary font-medium">Grupo Beneficente</span>
        </div>
      </div>

      {/* História */}
      <section className="py-16 bg-white">
        <div className="max-w-4xl mx-auto px-4">
          <p className="text-gold text-sm font-semibold uppercase tracking-[0.2em] mb-3">
            História
          </p>
          <h2 className="section-title">Sobre o Grupo</h2>
          <div className="section-divider" />
          <p className="text-gray-500 italic text-sm">
            Este espaço será preenchido com a história do Grupo Beneficente no
            Piauí.
          </p>
        </div>
      </section>

      {/* Gestão */}
      <section className="py-16 bg-cream">
        <div className="max-w-4xl mx-auto px-4">
          <p className="text-gold text-sm font-semibold uppercase tracking-[0.2em] mb-3">
            Gestão
          </p>
          <h2 className="section-title">Diretoria</h2>
          <div className="section-divider" />
          <div className="grid sm:grid-cols-2 gap-6">
            {["Presidente", "Vice-Presidente", "Secretário", "Tesoureiro"].map(
              (cargo) => (
                <div
                  key={cargo}
                  className="bg-white rounded-xl p-5 shadow-sm border-l-4 border-gold"
                >
                  <p className="text-xs text-gold font-semibold uppercase tracking-wide mb-1">
                    {cargo}
                  </p>
                  <p className="text-primary font-medium">A informar</p>
                </div>
              ),
            )}
          </div>
        </div>
      </section>

      {/* Notícias */}
      <section className="py-16 bg-white">
        <div className="max-w-4xl mx-auto px-4">
          <p className="text-gold text-sm font-semibold uppercase tracking-[0.2em] mb-3">
            Novidades
          </p>
          <h2 className="section-title">Notícias</h2>
          <div className="section-divider" />
          <p className="text-gray-500 italic text-sm">
            Nenhuma notícia publicada ainda.
          </p>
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
