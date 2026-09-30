"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, X, ChevronDown } from "lucide-react";
import { contactInfo } from "@/lib/siteInfo";
import { img } from "@/lib/images";

const navLinks = [
  { label: "Home", href: "/" },
  {
    label: "O GOB-PI",
    href: "/sobre",
    children: [
      { label: "História", href: "/sobre" },
      { label: "Lojas Jurisdicionadas", href: "/lojas-jurisdicionadas" },
      { label: "Organizações Paramaçônicas", href: "/paramaconicas" },
      { label: "Convênios", href: "/convenios" },
      { label: "Portal GOB-PI", href: "/login" },
    ],
  },
  {
    label: "Poderes",
    href: "/poderes",
    children: [
      { label: "Poder Executivo", href: "/poderes/poder-executivo" },
      { label: "Poder Legislativo", href: "/poderes/poder-legislativo" },
      { label: "Poder Judiciário", href: "/poderes/poder-judiciario" },
    ],
  },
  {
    label: "Maçonaria",
    href: "/maconaria",
    children: [
      { label: "O que é a Maçonaria?", href: "/maconaria#o-que-e" },
      { label: "Como me tornar um Maçom?", href: "/maconaria#como-ser" },
      { label: "FAQ", href: "/maconaria#faq" },
    ],
  },
  { label: "Notícias", href: "/noticias" },
  { label: "Contato", href: "/contato" },
  {
    label: "Links úteis",
    href: "/links-uteis",
    children: [
      {
        label: "Caixa postal GOB-PI",
        href: "https://email.uolhost.com.br/gobpi.org/",
      },
      {
        label: "Caixa postal GOB",
        href: "https://caixapostal.gob.org.br/",
      },
      {
        label: "Meta GOB",
        href: "https://meta.gob.org.br/sign-in",
      },
      {
        label: "Biblioteca virtual GOB",
        href: "https://bibliotecavirtual.gob.org.br/",
      },
      {
        label: "GOB Lex",
        href: "https://goblex.gob.org.br/",
      },
      {
        label: "New GOB Net",
        href: "https://newgobnet.gob.org.br/newcore/login",
      },
      {
        label: "SOR",
        href: "https://ritualistica.gob.org.br/",
      },
      {
        label: "SOL",
        href: "https://sol.gob.org.br/",
      },
    ],
  },
];

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [openDropdown, setOpenDropdown] = useState(null);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
    setOpenDropdown(null);

    const target = sessionStorage.getItem("__scrollTo");
    if (target) {
      sessionStorage.removeItem("__scrollTo");
      setTimeout(() => {
        document.getElementById(target)?.scrollIntoView({ behavior: "smooth" });
      }, 100);
    }
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  function handleSectionClick(e, href) {
    e.preventDefault();
    const [path, hash] = href.split("#");
    if (!hash) {
      router.push(path);
      return;
    }

    if (pathname === path) {
      document.getElementById(hash)?.scrollIntoView({ behavior: "smooth" });
    } else {
      sessionStorage.setItem("__scrollTo", hash);
      router.push(path);
    }
  }

  return (
    <>
      {/* Top bar - rola com a página */}
      <div className="bg-primary text-white text-sm py-2 hidden md:block">
        <div className="max-w-7xl mx-auto px-4 flex justify-between items-center">
          <span className="text-gray-300">
            {contactInfo.hours} &nbsp;|&nbsp; {contactInfo.phone}
          </span>
          <div className="flex items-center gap-4">
            <a
              href={`mailto:${contactInfo.email}`}
              className="text-gray-300 hover:text-gold transition-colors"
            >
              {contactInfo.email}
            </a>
            <a
              href={contactInfo.portalHref}
              className="bg-gold hover:bg-gold-dark text-white px-4 py-1 rounded text-sm font-semibold transition-colors"
            >
              Caixa Postal
            </a>
          </div>
        </div>
      </div>

      {/* Logo - segue com a página */}
      <div className="bg-white py-3 md:py-4">
        <div className="max-w-7xl mx-auto px-4 flex justify-center">
          <Link
            href="/"
            className="flex flex-col md:flex-row items-center gap-3 md:gap-6"
          >
            {/* Mobile: ambas logos lado a lado */}
            <div className="flex md:hidden items-center gap-5">
              <div
                className="w-20 h-20 sm:w-24 sm:h-24 rounded-full overflow-hidden flex items-center justify-center flex-shrink-0"
                style={{ backgroundColor: "#C7DFF7" }}
              >
                <img
                  src={img("gob.jpg")}
                  alt="Logo do GOB"
                  className="w-[68px] h-[68px] sm:w-20 sm:h-20 object-contain"
                />
              </div>
              <div
                className="w-20 h-20 sm:w-24 sm:h-24 rounded-full overflow-hidden flex items-center justify-center flex-shrink-0"
                style={{ backgroundColor: "#C7DFF7" }}
              >
                <img
                  src={img("gob-pi.jpg")}
                  alt="Logo do GOB-PI"
                  className="w-16 h-16 sm:w-20 sm:h-20 object-contain"
                />
              </div>
            </div>

            {/* Desktop: logo esquerda */}
            <div
              className="hidden md:flex w-32 h-32 lg:w-48 lg:h-48 rounded-full overflow-hidden items-center justify-center flex-shrink-0"
              style={{ backgroundColor: "#C7DFF7" }}
            >
              <img
                src={img("gob.jpg")}
                alt="Logo do GOB"
                className="w-28 h-28 lg:w-44 lg:h-44 object-contain"
              />
            </div>

            {/* Texto central */}
            <div className="text-center">
              {/* Mobile: texto simples escalável */}
              <p className="md:hidden text-primary font-serif font-bold text-lg sm:text-xl leading-snug">
                Grande Oriente do Brasil - Piauí
              </p>
              {/* Desktop: texto em arco SVG */}
              <svg
                viewBox="0 0 600 120"
                className="hidden md:block w-full h-20 lg:h-24"
              >
                <defs>
                  <path id="curve" d="M 10,110 Q 300,20 590,110" />
                </defs>
                <text
                  className="fill-primary font-serif font-bold"
                  fontSize="30"
                >
                  <textPath href="#curve" startOffset="50%" textAnchor="middle">
                    Grande Oriente do Brasil - Piauí
                  </textPath>
                </text>
              </svg>
              <p className="text-gray-500 text-sm sm:text-base md:text-lg lg:text-xl leading-tight mt-1 md:mt-0">
                AMAR SALVA VIDAS!
              </p>
            </div>

            {/* Desktop: logo direita */}
            <div
              className="hidden md:flex w-32 h-32 lg:w-48 lg:h-48 rounded-full overflow-hidden items-center justify-center flex-shrink-0"
              style={{ backgroundColor: "#C7DFF7" }}
            >
              <img
                src={img("gob-pi.jpg")}
                alt="Logo do GOB-PI"
                className="w-28 h-28 lg:w-40 lg:h-40 object-contain"
              />
            </div>
          </Link>
        </div>
      </div>

      {/* Nav - fica fixo no topo ao rolar */}
      <header
        className={`sticky top-0 z-50 bg-white transition-shadow duration-300 ${
          scrolled ? "shadow-lg" : "shadow-sm"
        }`}
      >
        {/* Desktop nav */}
        <nav className="hidden lg:flex items-center justify-center gap-1 border-b border-gray-100 py-2">
          {navLinks.map((link) => (
            <div key={link.href} className="relative group">
              {link.children ? (
                <>
                  <button
                    className={`flex items-center gap-1 px-4 py-2 text-sm font-medium rounded transition-colors ${
                      pathname.startsWith(link.href)
                        ? "text-gold"
                        : "text-gray-700 hover:text-primary"
                    }`}
                    onMouseEnter={() => setOpenDropdown(link.href)}
                    onMouseLeave={() => setOpenDropdown(null)}
                  >
                    {link.label}
                    <ChevronDown size={14} />
                  </button>
                  <div
                    className={`absolute top-full left-0 w-56 bg-white shadow-xl rounded-lg py-2 border-t-2 border-gold transition-all duration-200 ${
                      openDropdown === link.href
                        ? "opacity-100 visible translate-y-0"
                        : "opacity-0 invisible -translate-y-2"
                    }`}
                    onMouseEnter={() => setOpenDropdown(link.href)}
                    onMouseLeave={() => setOpenDropdown(null)}
                  >
                    {link.children.map((child) =>
                      child.href.startsWith("http") ? (
                        <a
                          key={child.href}
                          href={child.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="block px-4 py-2 text-sm text-gray-700 hover:text-gold hover:bg-gray-50 transition-colors"
                        >
                          {child.label}
                        </a>
                      ) : child.href.includes("#") ? (
                        <button
                          key={child.href}
                          onClick={(e) => handleSectionClick(e, child.href)}
                          className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:text-gold hover:bg-gray-50 transition-colors"
                        >
                          {child.label}
                        </button>
                      ) : (
                        <Link
                          key={child.href}
                          href={child.href}
                          prefetch={false}
                          className="block px-4 py-2 text-sm text-gray-700 hover:text-gold hover:bg-gray-50 transition-colors"
                        >
                          {child.label}
                        </Link>
                      ),
                    )}
                  </div>
                </>
              ) : (
                <Link
                  href={link.href}
                  className={`px-4 py-2 text-sm font-medium rounded transition-colors ${
                    pathname === link.href
                      ? "text-gold"
                      : "text-gray-700 hover:text-primary"
                  }`}
                >
                  {link.label}
                </Link>
              )}
            </div>
          ))}
        </nav>

        {/* Mobile nav bar */}
        <div className="lg:hidden flex items-center justify-between px-4 py-3 border-b border-gray-100">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
              <img
                src={img("logo.png")}
                alt="Logo do GOB-PI"
                className="w-full h-full object-cover rounded-full"
              />
            </div>
            <span className="text-primary font-serif font-bold text-base">
              GOB-PI
            </span>
          </Link>
          <button
            className="p-2 text-primary"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Abrir menu"
          >
            {menuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile menu - absolute dentro do header sticky: não afeta altura do header */}
        {menuOpen && (
          <div className="lg:hidden absolute top-full left-0 right-0 bg-white border-t border-gray-100 shadow-lg max-h-[calc(100dvh-57px)] overflow-y-auto">
            <nav className="max-w-7xl mx-auto px-4 py-4 flex flex-col gap-1">
              {navLinks.map((link) => (
                <div key={link.href}>
                  <Link
                    href={link.href}
                    className={`block px-4 py-3 rounded font-medium transition-colors ${
                      pathname === link.href
                        ? "text-gold bg-amber-50"
                        : "text-gray-700 hover:text-primary hover:bg-gray-50"
                    }`}
                  >
                    {link.label}
                  </Link>
                  {link.children && (
                    <div className="pl-4">
                      {link.children.map((child) =>
                        child.href.startsWith("http") ? (
                          <a
                            key={child.href}
                            href={child.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="block px-4 py-2 text-sm text-gray-600 hover:text-gold transition-colors"
                          >
                            {child.label}
                          </a>
                        ) : child.href.includes("#") ? (
                          <button
                            key={child.href}
                            onClick={(e) => handleSectionClick(e, child.href)}
                            className="block w-full text-left px-4 py-2 text-sm text-gray-600 hover:text-gold transition-colors"
                          >
                            {child.label}
                          </button>
                        ) : (
                          <Link
                            key={child.href}
                            href={child.href}
                            className="block px-4 py-2 text-sm text-gray-600 hover:text-gold transition-colors"
                          >
                            {child.label}
                          </Link>
                        ),
                      )}
                    </div>
                  )}
                </div>
              ))}
              <a
                href={contactInfo.portalHref}
                className="mt-4 bg-gold text-white text-center px-4 py-3 rounded font-semibold hover:bg-gold-dark transition-colors"
              >
                Caixa Postal
              </a>
            </nav>
          </div>
        )}
      </header>
    </>
  );
}
