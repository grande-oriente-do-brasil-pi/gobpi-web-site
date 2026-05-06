import type { Metadata } from "next";
import Link from "next/link";
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  Facebook,
  Instagram,
  Youtube,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Contato",
  description:
    "Entre em contato com o Grande Oriente do Brasil - Piauí. Endereço, telefone, e-mail e redes sociais.",
};

export default function ContatoPage() {
  return (
    <>
      {/* Page header */}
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
            Fale Conosco
          </p>
          <h1 className="text-white font-serif text-5xl font-bold mb-4">
            Contato
          </h1>
          <p className="text-gray-300 text-lg">
            Entre em contato com o GOB-PI. Estamos prontos para atendê-lo.
          </p>
        </div>
      </div>

      {/* Breadcrumb */}
      <div className="bg-gray-50 py-3 border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 text-sm text-gray-500">
          <Link href="/" className="hover:text-gold transition-colors">
            Home
          </Link>
          <span className="mx-2">›</span>
          <span className="text-primary font-medium">Contato</span>
        </div>
      </div>

      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-12">
            {/* Contact Info */}
            <div>
              <p className="text-gold text-sm font-semibold uppercase tracking-[0.2em] mb-3">
                Informações
              </p>
              <h2 className="section-title">Como nos encontrar</h2>
              <div className="section-divider" />

              <div className="space-y-6 mb-8">
                <div className="flex gap-4">
                  <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center flex-shrink-0">
                    <MapPin size={18} className="text-gold" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-primary mb-1">
                      Endereço
                    </h3>
                    <p className="text-gray-600 text-sm">
                      Rua Magalhães Filho, 1270
                      <br />
                      Marquês de Paranaguá
                      <br />
                      Teresina - PI, CEP: 64002-450
                    </p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center flex-shrink-0">
                    <Phone size={18} className="text-gold" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-primary mb-1">
                      Telefones
                    </h3>
                    <p className="text-gray-600 text-sm">
                      <a
                        href="tel:+558632213633"
                        className="hover:text-gold transition-colors"
                      >
                        (86) 3221-3633
                      </a>
                      <br />
                      <a
                        href="tel:+558632261531"
                        className="hover:text-gold transition-colors"
                      >
                        (86) 3226-1531
                      </a>
                    </p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center flex-shrink-0">
                    <Mail size={18} className="text-gold" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-primary mb-1">E-mail</h3>
                    <a
                      href="mailto:geral@goepi.org.br"
                      className="text-gray-600 text-sm hover:text-gold transition-colors"
                    >
                      geral@goepi.org.br
                    </a>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center flex-shrink-0">
                    <Clock size={18} className="text-gold" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-primary mb-1">
                      Horário de Atendimento
                    </h3>
                    <p className="text-gray-600 text-sm">
                      Segunda a Sexta-feira
                      <br />
                      09:00 às 17:00
                    </p>
                  </div>
                </div>
              </div>

              {/* Social media */}
              <div>
                <h3 className="font-semibold text-primary mb-4">
                  Redes Sociais
                </h3>
                <div className="flex gap-3">
                  <a
                    href="https://facebook.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-lg hover:bg-gold transition-colors text-sm"
                  >
                    <Facebook size={16} /> Facebook
                  </a>
                  <a
                    href="https://instagram.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-lg hover:bg-gold transition-colors text-sm"
                  >
                    <Instagram size={16} /> Instagram
                  </a>
                  <a
                    href="https://youtube.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-lg hover:bg-gold transition-colors text-sm"
                  >
                    <Youtube size={16} /> YouTube
                  </a>
                </div>
              </div>

              {/* Map placeholder */}
              <div className="mt-8 rounded-xl overflow-hidden border border-gray-200 h-48 bg-gray-100 flex items-center justify-center">
                <div className="text-center text-gray-400">
                  <MapPin size={32} className="mx-auto mb-2 text-gold" />
                  <p className="text-sm">
                    Rua Magalhães Filho, 1270 - Teresina, PI
                  </p>
                </div>
              </div>
            </div>

            {/* Contact Form */}
            <div>
              <p className="text-gold text-sm font-semibold uppercase tracking-[0.2em] mb-3">
                Mensagem
              </p>
              <h2 className="section-title">Envie-nos uma mensagem</h2>
              <div className="section-divider" />

              <form className="space-y-5">
                <div className="grid sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="nome"
                      className="block text-sm font-medium text-gray-700 mb-1"
                    >
                      Nome completo <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      id="nome"
                      name="nome"
                      required
                      className="w-full border border-gray-300 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-gold focus:border-transparent transition"
                      placeholder="Seu nome"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="email"
                      className="block text-sm font-medium text-gray-700 mb-1"
                    >
                      E-mail <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      required
                      className="w-full border border-gray-300 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-gold focus:border-transparent transition"
                      placeholder="seu@email.com"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="telefone"
                    className="block text-sm font-medium text-gray-700 mb-1"
                  >
                    Telefone
                  </label>
                  <input
                    type="tel"
                    id="telefone"
                    name="telefone"
                    className="w-full border border-gray-300 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-gold focus:border-transparent transition"
                    placeholder="(86) 99999-9999"
                  />
                </div>

                <div>
                  <label
                    htmlFor="assunto"
                    className="block text-sm font-medium text-gray-700 mb-1"
                  >
                    Assunto <span className="text-red-500">*</span>
                  </label>
                  <select
                    id="assunto"
                    name="assunto"
                    required
                    className="w-full border border-gray-300 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-gold focus:border-transparent transition bg-white"
                  >
                    <option value="">Selecione um assunto</option>
                    <option value="informacoes">
                      Informações sobre a Maçonaria
                    </option>
                    <option value="filiacao">Interesse em se filiar</option>
                    <option value="lojas">Informações sobre lojas</option>
                    <option value="administracao">
                      Assuntos administrativos
                    </option>
                    <option value="imprensa">Imprensa</option>
                    <option value="outros">Outros</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="mensagem"
                    className="block text-sm font-medium text-gray-700 mb-1"
                  >
                    Mensagem <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    id="mensagem"
                    name="mensagem"
                    required
                    rows={6}
                    className="w-full border border-gray-300 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-gold focus:border-transparent transition resize-none"
                    placeholder="Escreva sua mensagem aqui..."
                  />
                </div>

                <p className="text-xs text-gray-500">
                  * Campos obrigatórios. Suas informações serão tratadas com
                  sigilo e usadas apenas para responder à sua mensagem.
                </p>

                <button
                  type="submit"
                  className="w-full bg-gold hover:bg-gold-dark text-white py-4 rounded-lg font-semibold text-lg transition-colors duration-200 shadow-md"
                >
                  Enviar Mensagem
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-20 bg-cream">
        <div className="max-w-3xl mx-auto px-4">
          <div className="text-center mb-12">
            <p className="text-gold text-sm font-semibold uppercase tracking-[0.2em] mb-3">
              Dúvidas Frequentes
            </p>
            <h2 className="section-title">Perguntas Frequentes</h2>
            <div className="section-divider mx-auto" />
          </div>
          <div className="space-y-4">
            {[
              {
                q: "Qualquer pessoa pode se tornar maçom?",
                a: "A Maçonaria aceita homens livres, de boa conduta moral, que acreditem em um Ser Supremo e tenham 21 anos ou mais. O processo de admissão é feito por meio de candidatura e votação da loja.",
              },
              {
                q: "A Maçonaria é uma religião?",
                a: "Não. A Maçonaria não é uma religião e não possui dogmas religiosos. É uma instituição filosófica que pede apenas que seus membros acreditem em um Ser Supremo, respeitando a liberdade de crença de cada um.",
              },
              {
                q: "Qual é a sede do GOB-PI?",
                a: "A sede do Grande Oriente do Brasil - Piauí fica na Rua Magalhães Filho, 1270, Marquês de Paranaguá, CEP: 64002-450, Teresina - PI.",
              },
              {
                q: "Como posso entrar em contato com uma loja maçônica?",
                a: "Você pode entrar em contato diretamente com o GOB-PI pelos telefones (86) 3221-3633 / 3226-1531 ou pelo e-mail geral@goepi.org.br, e seremos gratos em orientá-lo sobre as lojas mais próximas.",
              },
            ].map((faq) => (
              <details
                key={faq.q}
                className="bg-white rounded-xl shadow-sm group"
              >
                <summary className="flex justify-between items-center p-6 cursor-pointer font-semibold text-primary list-none hover:text-gold transition-colors">
                  {faq.q}
                  <span className="text-gold group-open:rotate-45 transition-transform duration-200 text-xl ml-4 flex-shrink-0">
                    +
                  </span>
                </summary>
                <div className="px-6 pb-6 text-gray-600 text-sm leading-relaxed">
                  {faq.a}
                </div>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
