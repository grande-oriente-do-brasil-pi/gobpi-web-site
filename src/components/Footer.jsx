import Link from "next/link";
import { img } from "@/lib/images";
import { MapPin, Phone, Mail, Clock } from "lucide-react";

function InstagramIcon({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.5" fill="currentColor" stroke="none" />
    </svg>
  );
}

function YoutubeIcon({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22.54 6.42a2.78 2.78 0 0 0-1.95-1.96C18.88 4 12 4 12 4s-6.88 0-8.59.46A2.78 2.78 0 0 0 1.46 6.42 29 29 0 0 0 1 12a29 29 0 0 0 .46 5.58a2.78 2.78 0 0 0 1.95 1.96C5.12 20 12 20 12 20s6.88 0 8.59-.46a2.78 2.78 0 0 0 1.95-1.96A29 29 0 0 0 23 12a29 29 0 0 0-.46-5.58z" />
      <polygon points="9.75 15.02 15.5 12 9.75 8.98 9.75 15.02" fill="currentColor" stroke="none" />
    </svg>
  );
}
import { contactInfo } from "@/lib/siteInfo";

export default function Footer() {
  return (
    <footer className="bg-primary text-white">
      {/* Top divider */}
      <div className="h-1 bg-gold" />

      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="lg:col-span-0">
            <div className="flex items-center gap-1 mb-4">
              <div
                className="w-20 h-20 rounded-full overflow-hidden flex items-center justify-center mx-0 mb-0"
                style={{ backgroundColor: "#C7DFF7" }}
              >
                <img
                  src={img("gob-pi.jpg")}
                  alt="Logo do GOB-PI"
                  className="w-16 h-16 object-contain"
                />
              </div>
              <div>
                <p className="font-serif font-bold text-lg leading-tight">
                  GOB-PI
                </p>
                <p className="text-gray-400 text-xs leading-tight">
                  Grande Oriente do Brasil - Piauí
                </p>
              </div>
            </div>
            <div className="text-gray-400 text-sm leading-relaxed mx-6">
              Tradição, fraternidade e trabalho pelo progresso moral e
              intelectual do povo piauiense. <p>Amar salva vidas!</p>
            </div>
            {/* Social */}
            <div className="flex gap-3 mx-6 mt-2">
              <a
                href="https://www.instagram.com/grandeorientedobrasilpi"
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center hover:bg-gold transition-colors"
                aria-label="Instagram"
              >
                <InstagramIcon size={16} />
              </a>
              <a
                href="https://youtube.com/@gobpi"
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center hover:bg-gold transition-colors"
                aria-label="YouTube"
              >
                <YoutubeIcon size={16} />
              </a>
            </div>
          </div>

          {/* Links rápidos */}
          <div>
            <h3 className="font-serif font-semibold text-gold mb-4">
              Links Rápidos
            </h3>
            <ul className="space-y-2 text-sm">
              {[
                { label: "Home", href: "/" },
                { label: "O GOB-PI", href: "/sobre" },
                { label: "Portal GOB-PI", href: "/portal" },
                { label: "Convênios", href: "/convenios" },
                { label: "Notícias", href: "/noticias" },
                { label: "Contato", href: "/contato" },
              ].map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-gray-400 hover:text-gold transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Maçonaria */}
          <div>
            <h3 className="font-serif font-semibold text-gold mb-4">
              Maçonaria
            </h3>
            <ul className="space-y-2 text-sm">
              {[
                { label: "O que é a Maçonaria?", href: "/maconaria#o-que-e" },
                { label: "Como ser Maçom?", href: "/maconaria#como-ser" },
                {
                  label: "Lojas Jurisdicionadas",
                  href: "/lojas-jurisdicionadas",
                },
                { label: "Graus Maçônicos", href: "/maconaria#graus" },
                { label: "Princípios e Valores", href: "/maconaria#valores" },
              ].map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-gray-400 hover:text-gold transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contato */}
          <div>
            <h3 className="font-serif font-semibold text-gold mb-4">Contato</h3>
            <ul className="space-y-3 text-sm">
              <li className="flex gap-3 text-gray-400">
                <MapPin size={16} className="text-gold flex-shrink-0 mt-0.5" />
                <span>
                  Rua Magalhães Filho, 1270
                  <br />
                  Marquês de Paranaguá
                  <br />
                  Teresina - PI, CEP: 64002-450
                </span>
              </li>
              <li className="flex gap-3 text-gray-400">
                <Phone size={16} className="text-gold flex-shrink-0 mt-0.5" />
                <span>{contactInfo.phone}</span>
              </li>
              <li className="flex gap-3 text-gray-400">
                <Mail size={16} className="text-gold flex-shrink-0 mt-0.5" />
                <a
                  href={`mailto:${contactInfo.email}`}
                  className="hover:text-gold transition-colors"
                >
                  {contactInfo.email}
                </a>
              </li>
              <li className="flex gap-3 text-gray-400">
                <Clock size={16} className="text-gold flex-shrink-0 mt-0.5" />
                <span>{contactInfo.hours}</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 py-4 flex flex-col sm:flex-row justify-between items-center gap-2 text-xs text-gray-500">
          <p>
            © {new Date().getFullYear()} GOB-PI - Grande Oriente do Brasil -
            Piauí · CNPJ {contactInfo.cnpj}. Todos os direitos reservados.
          </p>
          <p>GOB-PI - Maçonaria Piauiense</p>
        </div>
      </div>
    </footer>
  );
}
