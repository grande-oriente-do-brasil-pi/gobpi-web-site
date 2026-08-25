"use client";

import {
  startTransition,
  useActionState,
  useEffect,
  useRef,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Upload,
  FileText,
  Trash2,
  Tag,
  CopyPlus,
} from "lucide-react";
import { Field } from "./member-fields";
import { formatBytes } from "@/lib/formatBytes";

// Deriva um nome curto e legível a partir de uma chave S3 completa, só para
// mostrar na mensagem de conflito (ex.: "aprendiz-macom/geral/Entrada.pdf"
// -> "Entrada").
function prettyName(key) {
  if (!key) return "";
  return key.split("/").pop().replace(/\.[^.]+$/, "");
}

// `fields` são os campos específicos de cada domínio (rito+nome, nome, ou
// número/ano/extra) — vêm prontos do chamador (Server Component) como JSX,
// não como função, porque Server Components não podem passar funções para
// Client Components.
export default function DocumentManager({
  documents,
  uploadAction,
  deleteAction,
  title,
  accept = "application/pdf",
  fileTypeLabel = "PDF",
  fields,
}) {
  const router = useRouter();
  const [state, formAction, isPending] = useActionState(uploadAction, null);
  const [fileName, setFileName] = useState("");
  const [conflictDismissed, setConflictDismissed] = useState(false);
  const formRef = useRef(null);
  // React reseta os campos do formulário (inclusive o <input type="file">,
  // que não pode ser repreenchido via JS) assim que a action termina, mesmo
  // quando ela só devolve um conflito. Por isso guardamos uma cópia do que
  // foi enviado antes desse reset acontecer, para reenviar depois.
  const pendingFormDataRef = useRef(null);

  useEffect(() => {
    if (state?.conflict) setConflictDismissed(false);
  }, [state]);

  useEffect(() => {
    if (!state?.success) return;
    pendingFormDataRef.current = null;
    formRef.current?.reset();
    setFileName("");
    router.refresh();
  }, [state, router]);

  const showConflict = state?.conflict && !conflictDismissed;

  function handleSubmit(e) {
    pendingFormDataRef.current = new FormData(e.currentTarget);
  }

  function resubmitWithResolution(resolution) {
    const snapshot = pendingFormDataRef.current;
    if (!snapshot) return;
    const formData = new FormData();
    for (const [key, value] of snapshot.entries()) {
      formData.append(key, value);
    }
    formData.set("resolution", resolution);
    startTransition(() => {
      formAction(formData);
    });
  }

  function cancelConflict() {
    setConflictDismissed(true);
    pendingFormDataRef.current = null;
    formRef.current?.reset();
    setFileName("");
  }

  return (
    <div className="space-y-10">
      <div>
        <h2 className="font-serif font-bold text-primary text-xl mb-6">{title}</h2>

        {state?.success && (
          <div className="bg-green-50 border border-green-200 rounded-xl px-6 py-4 mb-5 flex items-start gap-3">
            <CheckCircle2 size={18} className="text-green-600 flex-shrink-0 mt-0.5" />
            <p className="text-green-700 text-sm font-semibold">
              Documento enviado com sucesso!
            </p>
          </div>
        )}

        <form
          ref={formRef}
          action={formAction}
          onSubmit={handleSubmit}
          className="space-y-5 max-w-md"
        >
          {state?.error && (
            <div className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-red-600 text-sm">
              <AlertCircle size={15} className="flex-shrink-0" /> {state.error}
            </div>
          )}

          {fields}

          <Field label={`Arquivo ${fileTypeLabel}`} required>
            <label className="flex flex-col items-center justify-center w-full border-2 border-dashed border-gray-200 rounded-xl px-4 py-8 cursor-pointer hover:border-gold hover:bg-gold/5 transition-colors group">
              <input
                name="file"
                type="file"
                accept={accept}
                required
                className="sr-only"
                onChange={(e) => setFileName(e.target.files?.[0]?.name ?? "")}
              />
              {fileName ? (
                <>
                  <FileText size={24} className="text-gold mb-2" />
                  <span className="text-sm font-medium text-primary">{fileName}</span>
                  <span className="text-xs text-gray-400 mt-1">Clique para trocar</span>
                </>
              ) : (
                <>
                  <Upload
                    size={24}
                    className="text-gray-300 group-hover:text-gold mb-2 transition-colors"
                  />
                  <span className="text-sm text-gray-400 group-hover:text-gold transition-colors">
                    Selecionar {fileTypeLabel}
                  </span>
                </>
              )}
            </label>
          </Field>

          {showConflict ? (
            <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-4 space-y-3">
              <p className="text-sm text-amber-800">
                Já existe um arquivo chamado{" "}
                <strong>{prettyName(state.existingKey)}</strong>. O que deseja
                fazer?
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => resubmitWithResolution("overwrite")}
                  className="flex items-center gap-1.5 px-4 py-2 bg-amber-600 text-white rounded-lg text-xs font-semibold hover:bg-amber-700 disabled:opacity-60 transition-colors"
                >
                  <Upload size={12} /> Substituir
                </button>
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => resubmitWithResolution("keep-both")}
                  className="flex items-center gap-1.5 px-4 py-2 bg-white border border-amber-300 text-amber-800 rounded-lg text-xs font-semibold hover:bg-amber-100 disabled:opacity-60 transition-colors"
                >
                  <CopyPlus size={12} /> Manter os dois
                </button>
                <button
                  type="button"
                  onClick={cancelConflict}
                  className="px-4 py-2 text-xs text-gray-500 hover:text-gray-700 transition-colors"
                >
                  Cancelar
                </button>
              </div>
            </div>
          ) : (
            <button
              type="submit"
              disabled={isPending}
              className="flex items-center gap-2 px-6 py-2.5 bg-primary text-white rounded-xl text-sm font-semibold hover:bg-primary-dark disabled:opacity-60 transition-colors"
            >
              {isPending ? (
                <Loader2 size={15} className="animate-spin" />
              ) : (
                <Upload size={15} />
              )}
              Enviar documento
            </button>
          )}
        </form>
      </div>

      <div>
        <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-4">
          Documentos enviados
        </h3>
        {documents.length === 0 ? (
          <p className="text-sm text-gray-400">Nenhum documento enviado ainda.</p>
        ) : (
          <div className="space-y-3">
            {documents.map((doc) => (
              <DocumentRow key={doc.key} doc={doc} deleteAction={deleteAction} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function DocumentRow({ doc, deleteAction }) {
  const router = useRouter();
  const [confirm, setConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  async function handleDelete() {
    setLoading(true);
    setError(null);
    const result = await deleteAction(doc.key);
    if (result?.error) {
      setError(result.error);
      setLoading(false);
    } else {
      router.refresh();
    }
  }

  return (
    <div className="flex items-center gap-4 bg-white border border-gray-100 rounded-xl px-5 py-4 shadow-sm">
      <div className="w-10 h-10 bg-primary/5 rounded-lg flex items-center justify-center flex-shrink-0">
        <FileText size={18} className="text-gold" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-medium text-primary text-sm leading-snug truncate">{doc.nome}</p>
        <div className="flex items-center gap-3 mt-0.5 flex-wrap">
          {doc.tag && (
            <span className="flex items-center gap-1 text-xs text-gold font-semibold uppercase tracking-wide">
              <Tag size={10} />
              {doc.tag}
            </span>
          )}
          <span className="text-xs text-gray-300">{formatBytes(doc.tamanho)}</span>
        </div>
      </div>

      {!confirm ? (
        <button
          type="button"
          onClick={() => setConfirm(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 border border-gray-200 rounded-lg text-xs text-gray-500 hover:border-red-300 hover:text-red-500 transition-colors flex-shrink-0"
        >
          <Trash2 size={12} /> Excluir
        </button>
      ) : (
        <div className="flex items-center gap-2 flex-shrink-0">
          <button
            type="button"
            onClick={handleDelete}
            disabled={loading}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-red-600 text-white rounded-lg text-xs font-semibold hover:bg-red-700 disabled:opacity-60 transition-colors"
          >
            {loading ? (
              <Loader2 size={12} className="animate-spin" />
            ) : (
              <Trash2 size={12} />
            )}
            Confirmar
          </button>
          <button
            type="button"
            onClick={() => setConfirm(false)}
            className="text-xs text-gray-400 hover:text-gray-600 transition-colors"
          >
            Cancelar
          </button>
        </div>
      )}
      {error && <span className="text-xs text-red-500 flex-shrink-0">{error}</span>}
    </div>
  );
}
