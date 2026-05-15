"use client";

import {
  useActionState,
  useState,
  useRef,
  useEffect,
  useTransition,
} from "react";
import { createNewsAction } from "@/app/actions/news";
import {
  PenLine,
  X,
  CheckCircle,
  AlertCircle,
  Loader2,
  ImagePlus,
} from "lucide-react";
import RichTextEditor from "./RichTextEditor";

const CATEGORIAS = process.env.NEXT_PUBLIC_NEWS_CATEGORIES?.split(",") || [];
const MAX_PX = 1920;
const QUALITY = 0.82;

async function compressImage(file) {
  return new Promise((resolve) => {
    const img = new Image();
    const url = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(url);

      let { width, height } = img;
      if (width > MAX_PX) {
        height = Math.round((height * MAX_PX) / width);
        width = MAX_PX;
      }

      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      canvas.getContext("2d").drawImage(img, 0, 0, width, height);

      canvas.toBlob(
        (blob) => {
          const name = file.name.replace(/\.[^.]+$/, ".webp");
          resolve(new File([blob], name, { type: "image/webp" }));
        },
        "image/webp",
        QUALITY,
      );
    };

    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(file); // fallback: envia original sem comprimir
    };

    img.src = url;
  });
}

function formatBytes(bytes) {
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function NewsForm({
  memberLodges = [],
  hasGobPosition = false,
  initialOpen = false,
}) {
  const [formKey, setFormKey] = useState(0);
  return (
    <NewsFormInner
      key={formKey}
      onReset={() => setFormKey((k) => k + 1)}
      memberLodges={memberLodges}
      hasGobPosition={hasGobPosition}
      initialOpen={initialOpen}
    />
  );
}

function NewsFormInner({
  onReset,
  memberLodges,
  hasGobPosition,
  initialOpen = false,
}) {
  const [open, setOpen] = useState(initialOpen);
  const [state, formAction] = useActionState(createNewsAction, null);
  const [submitting, startTransition] = useTransition();
  const [summaryLen, setSummaryLen] = useState(0);
  const [previews, setPreviews] = useState([]);
  const [coverName, setCoverName] = useState("");
  const [compressing, setCompressing] = useState(false);
  const [editorContent, setEditorContent] = useState("");
  const objectUrlsRef = useRef([]);
  const compressedFilesRef = useRef([]);
  const SUMMARY_MAX = 160;

  const pending = submitting || compressing;

  useEffect(() => {
    return () => objectUrlsRef.current.forEach((u) => URL.revokeObjectURL(u));
  }, []);

  async function handlePhotosChange(e) {
    objectUrlsRef.current.forEach((u) => URL.revokeObjectURL(u));
    const files = Array.from(e.target.files ?? []);

    if (files.length === 0) {
      setPreviews([]);
      setCoverName("");
      compressedFilesRef.current = [];
      return;
    }

    setCompressing(true);
    const compressed = await Promise.all(files.map(compressImage));

    const next = compressed.map((f) => ({
      name: f.name,
      url: URL.createObjectURL(f),
      size: f.size,
    }));

    objectUrlsRef.current = next.map((p) => p.url);
    compressedFilesRef.current = compressed;
    setPreviews(next);
    setCoverName(next[0]?.name ?? "");
    setCompressing(false);
  }

  function handleSubmit(e) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    formData.set("content", editorContent);
    formData.delete("photos");
    compressedFilesRef.current.forEach((f) => formData.append("photos", f));
    startTransition(() => formAction(formData));
  }

  if (state?.success) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
        <div className="bg-white rounded-2xl shadow-2xl p-8 text-center max-w-sm w-full mx-4">
          <CheckCircle size={48} className="text-green-500 mx-auto mb-4" />
          <h3 className="font-serif font-bold text-primary text-xl mb-2">
            Notícia publicada!
          </h3>
          <p className="text-gray-500 text-sm mb-6">
            Sua notícia foi enviada com sucesso e estará disponível em breve.
          </p>
          <button
            onClick={onReset}
            className="w-full px-5 py-2.5 bg-primary text-white rounded-xl text-sm font-semibold hover:bg-primary-dark transition-colors"
          >
            Ok
          </button>
        </div>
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
    <form
      onSubmit={handleSubmit}
      className="bg-gray-50 rounded-2xl border border-gray-200 p-6 space-y-5"
    >
      <div className="flex items-center justify-between">
        <h3 className="font-serif font-bold text-primary text-lg">
          Nova Notícia
        </h3>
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
            <option key={l.id} value={l.id}>
              {l.name}
            </option>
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
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      <div>
        <div className="flex items-center justify-between mb-1.5">
          <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide">
            Resumo
          </label>
          <span
            className={`text-xs ${summaryLen > SUMMARY_MAX ? "text-red-500 font-semibold" : "text-gray-400"}`}
          >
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
        </label>
        <RichTextEditor
          onChange={setEditorContent}
          placeholder="Escreva o conteúdo da notícia aqui…"
        />
      </div>

      {/* Upload de fotos */}
      <div>
        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
          Fotos
          {previews.length > 0 && (
            <span className="ml-1 normal-case font-normal text-gray-400">
              - clique na foto para definir a capa
            </span>
          )}
        </label>

        <label
          className={`flex flex-col items-center justify-center gap-2 border-2 border-dashed rounded-xl p-5 cursor-pointer transition-colors bg-white ${
            compressing
              ? "border-gold/50 bg-gold/5"
              : "border-gray-200 hover:border-gold hover:bg-gold/5"
          }`}
        >
          {compressing ? (
            <>
              <Loader2 size={22} className="text-gold animate-spin" />
              <span className="text-sm text-gold font-medium">
                Comprimindo imagens…
              </span>
            </>
          ) : (
            <>
              <ImagePlus size={22} className="text-gray-300" />
              <span className="text-sm text-gray-400">
                Clique para selecionar fotos
              </span>
              <span className="text-xs text-gray-300">
                JPG, PNG ou WebP · comprimidas automaticamente
              </span>
            </>
          )}
          <input
            type="file"
            name="photos"
            multiple
            accept="image/jpeg,image/png,image/webp"
            onChange={handlePhotosChange}
            className="sr-only"
          />
        </label>

        {previews.length > 0 && (
          <>
            <input type="hidden" name="cover_name" value={coverName} />
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 mt-3">
              {previews.map((p) => {
                const isCover = p.name === coverName;
                return (
                  <button
                    key={p.name}
                    type="button"
                    onClick={() => setCoverName(p.name)}
                    className={`relative rounded-lg overflow-hidden border-2 transition-all focus:outline-none ${
                      isCover
                        ? "border-gold shadow-md ring-1 ring-gold/30"
                        : "border-gray-200 hover:border-gray-300"
                    }`}
                  >
                    <img
                      src={p.url}
                      alt={p.name}
                      className="w-full h-24 object-cover"
                    />
                    <div
                      className={`absolute inset-x-0 bottom-0 py-1 text-center text-xs font-semibold ${
                        isCover
                          ? "bg-gold text-white"
                          : "bg-black/40 text-white/80"
                      }`}
                    >
                      {isCover ? "★ Capa" : "Capa"}
                    </div>
                    <div className="absolute top-1 right-1 bg-black/50 text-white text-[10px] px-1.5 py-0.5 rounded">
                      {formatBytes(p.size)}
                    </div>
                  </button>
                );
              })}
            </div>
          </>
        )}
      </div>

      <div>
        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
          Palavras-chave
          <span className="ml-1 normal-case font-normal text-gray-400">
            (separadas por vírgula)
          </span>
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
          {pending ? (
            <Loader2 size={14} className="animate-spin" />
          ) : (
            <PenLine size={14} />
          )}
          {compressing ? "Comprimindo…" : submitting ? "Enviando…" : "Publicar"}
        </button>
      </div>
    </form>
  );
}
