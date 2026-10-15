import { formsRepository } from "infra/repository";
import FeedbackForm from "@/components/FeedbackForm";

// Página não listada: fora do menu, do sitemap e dos buscadores.
export const dynamic = "force-dynamic";

export const metadata = {
  title: "Pesquisa",
  robots: { index: false, follow: false },
};

export default async function PesquisaPage() {
  const form = await formsRepository.findActive().catch(() => null);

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
            Sua opinião
          </p>
          <h1 className="text-white font-serif text-4xl md:text-5xl font-bold mb-4">
            {form ? form.name : "Pesquisa"}
          </h1>
          {form?.description && (
            <p className="text-gray-300 text-lg">{form.description}</p>
          )}
        </div>
      </div>

      <section className="py-12 md:py-16 bg-gray-50">
        <div className="max-w-3xl mx-auto px-4">
          {form ? (
            <FeedbackForm form={form} />
          ) : (
            <div className="bg-white rounded-xl border border-gray-200 p-10 text-center">
              <h2 className="font-serif text-2xl font-bold text-primary mb-2">
                Nenhuma pesquisa aberta no momento
              </h2>
              <p className="text-gray-600">
                Obrigado pelo interesse. Volte em outra ocasião.
              </p>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
