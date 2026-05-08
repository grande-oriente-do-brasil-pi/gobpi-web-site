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
import { contactInfo } from "@/lib/siteInfo";

export default function Footer() {
  return (
    <footer className="bg-primary text-white">
      {/* Top divider */}
      <div className="h-1 bg-gold" />

      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="lg:col-span-1">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-14 h-14 bg-white rounded-full flex items-center justify-center flex-shrink-0">
                <img
                  src="/images/logo.png"
                  alt="Logo do GOB-PI"
                  className="w-full h-full object-cover rounded-full"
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
            <div className="text-gray-400 text-sm leading-relaxed">
              Tradição, fraternidade e trabalho pelo progresso moral e
              intelectual do povo piauiense. <p>Amar salva vidas!</p>
            </div>
            {/* Social */}
            <div className="flex gap-3 mt-6">
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center hover:bg-gold transition-colors"
                aria-label="Facebook"
              >
                <Facebook size={16} />
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center hover:bg-gold transition-colors"
                aria-label="Instagram"
              >
                <Instagram size={16} />
              </a>
              <a
                href="https://youtube.com"
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center hover:bg-gold transition-colors"
                aria-label="YouTube"
              >
                <Youtube size={16} />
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
                { label: "Administração", href: "/administracao" },
                { label: "Maçonaria", href: "/maconaria" },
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
                { label: "Lojas Filiadas", href: "/maconaria#lojas" },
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
            Piauí. Todos os direitos reservados.
          </p>
          <p>GOB-PI - Maçonaria Piauiense</p>
        </div>
      </div>
    </footer>
  );
}
