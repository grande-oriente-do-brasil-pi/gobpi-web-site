import ConveniosFilter from "@/components/ConveniosFilter";
import { categorias } from "./data.js";

export const metadata = {
  title: "Convênios",
  description:
    "Conheça os convênios e benefícios exclusivos para os irmãos do Grande Oriente do Brasil - Piauí.",
};

export default function ConveniosPage() {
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
            Benefícios
          </p>
          <h1 className="text-white font-serif text-5xl font-bold mb-4">
            Convênios
          </h1>
          <p className="text-gray-300 text-lg">
            Descontos e benefícios exclusivos para os irmãos do GOB-PI e seus
            dependentes.
          </p>
        </div>
      </div>

      {/* Informações importantes */}
      <section className="py-10 bg-amber-50 border-b border-gold/20">
        <div className="max-w-5xl mx-auto px-4">
          <h2 className="font-serif font-bold text-primary text-base mb-3">
            Informações Importantes
          </h2>
          <ul className="space-y-1.5 text-sm text-gray-600">
            {[
              "São beneficiários os irmãos regulares do GOB-PI e seus dependentes.",
              "O documento comprobatório aceito é a Carteira de Identidade Maçônica – CIM, dentro da validade.",
              "O GOB-PI não responde por inadimplências ou prejuízos oriundos de caso fortuito ou força maior.",
              "As formas de pagamento obedecem ao praticado em cada estabelecimento.",
              "Os descontos não são acumuláveis com promoções, liquidações etc.",
            ].map((info, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="text-gold mt-0.5 flex-shrink-0">▸</span>
                {info}
              </li>
            ))}
          </ul>
          <div className="mt-4 pt-4 border-t border-gold/20 flex flex-wrap gap-4 text-sm text-gray-600 items-center">
            <span className="font-semibold text-primary">
              Informações e novos convênios:
            </span>
            <a
              href="mailto:convenios@goepi.org.br"
              className="text-gold hover:underline"
            >
              convenios@goepi.org.br
            </a>
            <span>(86) 3221-3633 / (86) 3226-1531</span>
          </div>
        </div>
      </section>

      {/* Filtro + Cards */}
      <section className="py-12 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <ConveniosFilter categorias={categorias} />
        </div>
      </section>
    </>
  );
}
