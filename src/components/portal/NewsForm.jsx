"use client";

import { useActionState, useState } from "react";
import { createNewsAction } from "@/app/actions/news";
import { PenLine, X, CheckCircle, AlertCircle, Loader2 } from "lucide-react";

const CATEGORIAS = ["Institucional", "Ação Social", "Lojas", "Educação", "Eventos"];

export default function NewsForm({ memberLodges = [], hasGobPosition = false }) {
  const [formKey, setFormKey] = useState(0);
  return (
    <NewsFormInner
      key={formKey}
      onReset={() => setFormKey((k) => k + 1)}
      memberLodges={memberLodges}
      hasGobPosition={hasGobPosition}
    />
  );
}

function NewsFormInner({ onReset, memberLodges, hasGobPosition }) {
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState(createNewsAction, null);
  const [summaryLen, setSummaryLen] = useState(0);
  const SUMMARY_MAX = 160;

  if (state?.success) {
    return (
      <div className="bg-green-50 border border-green-200 rounded-xl p-8 text-center">
        <CheckCircle size={32} className="text-green-500 mx-auto mb-3" />
        <p className="font-semibold text-green-800 mb-1">
          {state.status === "draft" ? "Rascunho salvo!" : "Notícia publicada!"}
        </p>
        <p className="text-green-600 text-sm mb-5">
          {state.status === "draft"
            ? "A notícia foi salva como rascunho e ficará invisível até ser publicada."
            : "A notícia foi publicada com sucesso."}
        </p>
        <button
          onClick={onReset}
          className="text-sm font-medium text-primary hover:text-gold transition-colors"
        >
          ← Criar outra notícia
        </button>
      </div>
    );
  }

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-2 px-5 py-3 bg-primary text-white rounded-xl text-sm font-semibold hover:bg-primary-dark transition-colors"
      >
        <PenLine size={15} />
        Nova Notícia
      </button>
    );
  }

  return (
    <form action={action} className="bg-gray-50 rounded-2xl border border-gray-200 p-6 space-y-5">
      <div className="flex items-center justify-between">
        <h3 className="font-serif font-bold text-primary text-lg">Nova Notícia</h3>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="text-gray-400 hover:text-gray-600 transition-colors"
        >
          <X size={18} />
        </button>
      </div>

      {state?.error && (
        <div className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-red-600 text-sm">
          <AlertCircle size={15} className="flex-shrink-0" />
          {state.error}
        </div>
      )}

      <div>
        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
          Título <span className="text-red-400">*</span>
        </label>
        <input
          name="title"
          type="text"
          required
          placeholder="Título da notícia"
          className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm text-primary focus:outline-none focus:ring-2 focus:ring-gold/30 focus:border-gold transition-colors bg-white"
        />
      </div>

      <div>
        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
          Publicar como
        </label>
        <select
          name="lodge_id"
          className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm text-primary focus:outline-none focus:ring-2 focus:ring-gold/30 focus:border-gold transition-colors bg-white"
        >
          {hasGobPosition && <option value="">GOB-PI</option>}
          {memberLodges.map((l) => (
            <option key={l.id} value={l.id}>{l.name}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
          Categoria
        </label>
        <select
          name="category"
          className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm text-primary focus:outline-none focus:ring-2 focus:ring-gold/30 focus:border-gold transition-colors bg-white"
        >
          <option value="">Sem categoria</option>
          {CATEGORIAS.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </div>

      <div>
        <div className="flex items-center justify-between mb-1.5">
          <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide">
            Resumo
          </label>
          <span className={`text-xs ${summaryLen > SUMMARY_MAX ? "text-red-500 font-semibold" : "text-gray-400"}`}>
            {summaryLen}/{SUMMARY_MAX}
          </span>
        </div>
        <textarea
          name="summary"
          rows={2}
          maxLength={SUMMARY_MAX}
          placeholder="Breve descrição da notícia (aparece nos cards)"
          onChange={(e) => setSummaryLen(e.target.value.length)}
          className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm text-primary focus:outline-none focus:ring-2 focus:ring-gold/30 focus:border-gold transition-colors bg-white resize-y"
        />
      </div>

      <div>
        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
          Conteúdo
          <span className="ml-1 normal-case font-normal text-gray-400">(HTML aceito)</span>
        </label>
        <textarea
          name="content"
          rows={10}
          placeholder="<p>Corpo da notícia...</p>"
          className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm text-primary focus:outline-none focus:ring-2 focus:ring-gold/30 focus:border-gold transition-colors bg-white resize-y font-mono"
        />
      </div>

      <div>
        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
          URL da imagem de capa
        </label>
        <input
          name="cover_url"
          type="url"
          placeholder="https://..."
          className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm text-primary focus:outline-none focus:ring-2 focus:ring-gold/30 focus:border-gold transition-colors bg-white"
        />
      </div>

      <div>
        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
          Palavras-chave
          <span className="ml-1 normal-case font-normal text-gray-400">(separadas por vírgula)</span>
        </label>
        <input
          name="keywords"
          type="text"
          placeholder="maçonaria, GOB-PI, loja"
          className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm text-primary focus:outline-none focus:ring-2 focus:ring-gold/30 focus:border-gold transition-colors bg-white"
        />
      </div>

      <div className="flex items-center justify-end gap-3 pt-2 border-t border-gray-200">
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="px-4 py-2.5 text-sm text-gray-500 hover:text-primary transition-colors"
        >
          Cancelar
        </button>
        <button
          type="submit"
          disabled={pending}
          className="flex items-center gap-2 px-6 py-2.5 bg-primary text-white rounded-xl text-sm font-semibold hover:bg-primary-dark disabled:opacity-60 transition-colors"
        >
          {pending ? <Loader2 size={14} className="animate-spin" /> : <PenLine size={14} />}
          {pending ? "Salvando..." : "Salvar"}
        </button>
      </div>
    </form>
  );
}
