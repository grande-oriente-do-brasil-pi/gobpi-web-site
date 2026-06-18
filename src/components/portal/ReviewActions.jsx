"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle, XCircle, Loader2, AlertTriangle, Pencil } from "lucide-react";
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

export default function ReviewActions({ news }) {
  const router = useRouter();
  const [loading, setLoading] = useState(null);
  const [error, setError] = useState(null);
  const [showDenyForm, setShowDenyForm] = useState(false);
  const [showEditForm, setShowEditForm] = useState(false);
  const [reason, setReason] = useState("");

  async function handlePublish() {
    setLoading("publish");
    setError(null);
    try {
      const result = await publishNewsAction(news.id);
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

  if (showEditForm) {
    return (
      <NewsForm
        news={news}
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
          Publicar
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
