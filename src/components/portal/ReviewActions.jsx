"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle,
  XCircle,
  Loader2,
  AlertTriangle,
  Pencil,
  Share2,
  Copy,
} from "lucide-react";
import { publishNewsAction, denyNewsAction } from "@/app/actions/news";
import NewsForm from "./NewsForm";

const DENIAL_REASONS = [
  "Imagens inapropriadas",
  "Texto com erros graves",
  "Texto ofensivo ou discriminatório",
  "Conteúdo fora do escopo institucional",
  "Informações incorretas ou enganosas",
  "Outro",
];

export default function ReviewActions({
  news,
  photos = [],
  isCommunicationSecretary = false,
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(null);
  const [error, setError] = useState(null);
  const [showDenyForm, setShowDenyForm] = useState(false);
  const [showEditForm, setShowEditForm] = useState(false);
  const [reason, setReason] = useState("");
  const [instagramResult, setInstagramResult] = useState(null);

  async function handlePublish() {
    setLoading("publish");
    setError(null);
    try {
      const result = await publishNewsAction(news.id);
      if (result?.error) {
        setError(result.error);
      } else if (result?.instagram || isCommunicationSecretary) {
        // Fica na tela para mostrar o resultado do Instagram e a mensagem
        // do WhatsApp.
        setInstagramResult(result.instagram ?? { skipped: true });
      } else {
        router.push("/portal");
      }
    } catch (err) {
      console.error(err);
      setError("Erro inesperado. Tente novamente.");
    } finally {
      setLoading(null);
    }
  }

  async function handleDeny() {
    if (!reason) return;
    setLoading("deny");
    setError(null);
    try {
      const result = await denyNewsAction(news.id, reason);
      if (result?.error) {
        setError(result.error);
      } else {
        router.push("/portal");
      }
    } catch (err) {
      console.error(err);
      setError("Erro inesperado. Tente novamente.");
    } finally {
      setLoading(null);
    }
  }

  if (instagramResult) {
    return (
      <div className="space-y-4">
        <p className="flex items-center gap-2 text-sm text-green-700 bg-green-50 border border-green-200 rounded-lg px-4 py-2">
          <CheckCircle size={15} /> Notícia publicada no site.
        </p>
        {instagramResult.skipped ? null : instagramResult.error ? (
          <p className="flex items-start gap-2 text-sm text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-4 py-2">
            <AlertTriangle size={15} className="mt-0.5 flex-shrink-0" />
            <span>
              {instagramResult.error} A notícia continua publicada no site.
            </span>
          </p>
        ) : (
          <p className="flex items-center gap-2 text-sm text-green-700 bg-green-50 border border-green-200 rounded-lg px-4 py-2">
            <CheckCircle size={15} /> Publicada no Instagram.
            {instagramResult.permalink && (
              <a
                href={instagramResult.permalink}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold underline"
              >
                Ver post
              </a>
            )}
          </p>
        )}
        {isCommunicationSecretary && (
          <WhatsAppShare
            news={news}
            instagramUrl={instagramResult.permalink ?? null}
          />
        )}
        <button
          onClick={() => router.push("/portal")}
          className="px-5 py-2.5 bg-primary text-white rounded-xl text-sm font-semibold hover:bg-primary-dark transition-colors"
        >
          Voltar ao portal
        </button>
      </div>
    );
  }

  if (showEditForm) {
    return (
      <NewsForm
        news={news}
        existingPhotos={photos}
        isCommunicationSecretary={isCommunicationSecretary}
        initialOpen
        onSaved={() => {
          setShowEditForm(false);
          router.refresh();
        }}
      />
    );
  }

  return (
    <div className="space-y-4">
      {error && (
        <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-4 py-2">
          {error}
        </p>
      )}

      <div className="flex gap-3">
        <button
          onClick={handlePublish}
          disabled={!!loading}
          className="flex items-center gap-2 px-6 py-2.5 bg-green-600 text-white rounded-xl text-sm font-semibold hover:bg-green-700 disabled:opacity-60 transition-colors"
        >
          {loading === "publish" ? (
            <Loader2 size={15} className="animate-spin" />
          ) : (
            <CheckCircle size={15} />
          )}
          {loading === "publish" && news.instagram_publish
            ? "Publicando no site e no Instagram…"
            : "Publicar"}
        </button>

        <button
          onClick={() => setShowEditForm(true)}
          disabled={!!loading}
          className="flex items-center gap-2 px-6 py-2.5 bg-white border border-gray-200 text-gray-600 rounded-xl text-sm font-semibold hover:border-gold hover:text-gold disabled:opacity-60 transition-colors"
        >
          <Pencil size={15} />
          Editar
        </button>

        <button
          onClick={() => setShowDenyForm((v) => !v)}
          disabled={!!loading}
          className="flex items-center gap-2 px-6 py-2.5 bg-red-600 text-white rounded-xl text-sm font-semibold hover:bg-red-700 disabled:opacity-60 transition-colors"
        >
          <XCircle size={15} />
          Negar
        </button>
      </div>

      {showDenyForm && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 space-y-3">
          <div className="flex items-center gap-2 text-red-700">
            <AlertTriangle size={15} />
            <p className="text-sm font-semibold">Motivo da recusa</p>
          </div>
          <select
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className="w-full border border-red-200 rounded-lg px-3 py-2 text-sm text-gray-700 bg-white focus:outline-none focus:ring-2 focus:ring-red-300"
          >
            <option value="">Selecione um motivo...</option>
            {DENIAL_REASONS.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
          <div className="flex gap-2">
            <button
              onClick={handleDeny}
              disabled={!reason || !!loading}
              className="flex items-center gap-2 px-5 py-2 bg-red-600 text-white rounded-lg text-sm font-semibold hover:bg-red-700 disabled:opacity-50 transition-colors"
            >
              {loading === "deny" ? (
                <Loader2 size={14} className="animate-spin" />
              ) : (
                <XCircle size={14} />
              )}
              Confirmar recusa
            </button>
            <button
              onClick={() => { setShowDenyForm(false); setReason(""); }}
              disabled={!!loading}
              className="px-5 py-2 text-sm text-gray-500 hover:text-gray-700 transition-colors"
            >
              Cancelar
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function buildWhatsAppMessage(news, instagramUrl) {
  const site = (process.env.NEXT_PUBLIC_SITE_URL || "https://gobpi.org.br").replace(
    /\/$/,
    "",
  );
  return [
    `*${news.title}*`,
    news.summary,
    `📰 Leia no site: ${site}/noticias/${news.id}`,
    instagramUrl ? `📷 Veja no Instagram: ${instagramUrl}` : null,
  ]
    .filter(Boolean)
    .join("\n\n");
}

// Mensagem pronta para os grupos. No celular, o compartilhamento nativo
// deixa escolher vários grupos do WhatsApp de uma vez; no computador abre o
// WhatsApp Web com o texto.
function WhatsAppShare({ news, instagramUrl }) {
  const [message, setMessage] = useState(() =>
    buildWhatsAppMessage(news, instagramUrl),
  );
  const [copied, setCopied] = useState(false);

  async function handleShare() {
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({ text: message });
        return;
      } catch (err) {
        if (err?.name === "AbortError") return; // usuário cancelou
      }
    }
    window.open(
      `https://wa.me/?text=${encodeURIComponent(message)}`,
      "_blank",
      "noopener,noreferrer",
    );
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="rounded-xl border border-gray-200 bg-gray-50 p-4 space-y-3">
      <p className="text-sm font-semibold text-primary">Mensagem para o WhatsApp</p>
      <textarea
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        rows={7}
        className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-700 bg-white focus:outline-none focus:ring-2 focus:ring-gold/30 focus:border-gold resize-y"
      />
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={handleShare}
          className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg text-sm font-semibold hover:bg-green-700 transition-colors"
        >
          <Share2 size={14} /> Compartilhar
        </button>
        <button
          type="button"
          onClick={handleCopy}
          className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 text-gray-600 rounded-lg text-sm font-semibold hover:border-gold hover:text-gold transition-colors"
        >
          <Copy size={14} /> {copied ? "Copiado!" : "Copiar"}
        </button>
      </div>
    </div>
  );
}
