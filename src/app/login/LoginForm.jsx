"use client";

import { useState, useTransition } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Eye, EyeOff, Lock, Hash, KeyRound } from "lucide-react";
import { img } from "@/lib/images";

export default function LoginForm() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showPalavra, setShowPalavra] = useState(false);

  function handleSubmit(e) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const cim = formData.get("cim")?.toString().trim();
    const password = formData.get("password")?.toString();
    const palavra = formData.get("palavra")?.toString().trim();

    if (!cim || !password || !palavra) {
      setError("Preencha todos os campos.");
      return;
    }

    setError("");

    startTransition(async () => {
      const result = await signIn("credentials", {
        cim,
        password,
        palavra,
        redirect: false,
      });

      if (!result?.ok) {
        setError(result?.error ?? "Credenciais inválidas.");
      } else {
        router.push("/portal");
        router.refresh();
      }
    });
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary to-primary-dark flex items-center justify-center px-4 py-16">
      <div
        className="fixed inset-0 opacity-5 pointer-events-none"
        style={{
          backgroundImage: `repeating-linear-gradient(
            45deg, transparent, transparent 40px,
            rgba(197,151,58,0.5) 40px, rgba(197,151,58,0.5) 41px
          )`,
        }}
      />

      <div className="relative w-full max-w-md">
        <div className="text-center mb-8">
          <Link href="/">
            <div className="w-24 h-24 rounded-full border-4 border-gold bg-primary mx-auto mb-4 flex items-center justify-center overflow-hidden">
              <img src={img("logo.png")} alt="GOB-PI" className="w-full h-full object-cover" />
            </div>
          </Link>
          <h1 className="text-white font-serif text-3xl font-bold">Portal do Irmão</h1>
          <p className="text-gray-400 text-sm mt-2">Grande Oriente do Brasil - Piauí</p>
        </div>

        <div className="bg-white rounded-2xl shadow-2xl p-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center flex-shrink-0">
              <Lock size={14} className="text-gold" />
            </div>
            <div>
              <p className="font-semibold text-primary text-sm">Acesso Restrito</p>
              <p className="text-gray-400 text-xs">Exclusivo para membros ativos</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label htmlFor="cim" className="block text-sm font-medium text-gray-700 mb-1">
                CIM <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Hash size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                <input
                  type="text"
                  id="cim"
                  name="cim"
                  required
                  inputMode="numeric"
                  placeholder="Seu número de CIM"
                  className="w-full border border-gray-300 rounded-lg pl-9 pr-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-gold focus:border-transparent transition"
                />
              </div>
              <p className="text-xs text-gray-400 mt-1">Cadastro de Identificação Maçônica</p>
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
                Senha <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <KeyRound size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                <input
                  type={showPassword ? "text" : "password"}
                  id="password"
                  name="password"
                  required
                  placeholder="Sua senha"
                  className="w-full border border-gray-300 rounded-lg pl-9 pr-10 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-gold focus:border-transparent transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  tabIndex={-1}
                  aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <div>
              <label htmlFor="palavra" className="block text-sm font-medium text-gray-700 mb-1">
                Palavra Semestral <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                <input
                  type={showPalavra ? "text" : "password"}
                  id="palavra"
                  name="palavra"
                  required
                  placeholder="Palavra semestral vigente"
                  className="w-full border border-gray-300 rounded-lg pl-9 pr-10 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-gold focus:border-transparent transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPalavra((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  tabIndex={-1}
                  aria-label={showPalavra ? "Ocultar palavra" : "Mostrar palavra"}
                >
                  {showPalavra ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              <p className="text-xs text-gray-400 mt-1">A palavra do semestre atual ou anterior é aceita</p>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-4 py-3">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={isPending}
              className="w-full bg-primary hover:bg-primary-light text-white py-3 rounded-lg font-semibold transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {isPending ? "Verificando..." : "Entrar"}
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-gray-100 text-center">
            <p className="text-xs text-gray-400">
              Problemas com o acesso?{" "}
              <Link href="/contato" className="text-gold hover:underline">Contate o GOB-PI</Link>.
            </p>
          </div>
        </div>

        <div className="text-center mt-6">
          <Link href="/" className="text-gray-400 hover:text-white text-sm transition-colors">
            ← Voltar ao site
          </Link>
        </div>
      </div>
    </div>
  );
}
