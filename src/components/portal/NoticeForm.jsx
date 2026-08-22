"use client";

import { useActionState, useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, Loader2, Save, Trash2 } from "lucide-react";
import {
  createNoticeAction,
  updateNoticeAction,
  deleteNoticeAction,
} from "@/app/actions/notices";
import { INPUT, INPUT_ERROR, Field } from "./member-fields";
import RichTextEditor from "./RichTextEditor";

function toDateInputValue(value) {
  if (!value) return "";
  return new Date(value).toISOString().slice(0, 10);
}

export default function NoticeForm({ notice }) {
  const isEdit = !!notice;
  const action = isEdit ? updateNoticeAction : createNoticeAction;
  const [state, formAction] = useActionState(action, null);
  const [pending, startTransition] = useTransition();
  const [editorContent, setEditorContent] = useState(notice?.body ?? "");
  const router = useRouter();

  useEffect(() => {
    if (state?.success) {
      router.push("/portal/avisos");
      router.refresh();
    }
  }, [state, router]);

  useEffect(() => {
    if (state?.field) {
      const el = document.querySelector(`[name="${state.field}"]`);
      el?.focus();
      el?.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [state]);

  const submitted = state?.values;

  function val(name, fallback = "") {
    if (submitted && submitted[name] !== undefined)
      return submitted[name] ?? fallback;
    return notice?.[name] ?? fallback;
  }

  function cls(name) {
    return `${INPUT} ${state?.field === name ? INPUT_ERROR : ""}`;
  }

  function handleSubmit(e) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    formData.set("body", editorContent);
    startTransition(() => formAction(formData));
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8 max-w-2xl mx-auto">
      {isEdit && <input type="hidden" name="id" value={notice.id} />}

      {state?.error && (
        <div className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-red-600 text-sm">
          <AlertCircle size={15} className="flex-shrink-0" /> {state.error}
        </div>
      )}

      <section className="bg-gray-50 rounded-2xl border border-gray-200 p-6 space-y-5">
        <h3 className="font-serif font-bold text-primary text-base">Aviso</h3>

        <Field label="Título" required>
          <input
            name="title"
            type="text"
            required
            defaultValue={val("title")}
            placeholder="Ex: Convocação para Sessão Magna"
            className={cls("title")}
          />
        </Field>

        <div className="grid grid-cols-2 gap-4">
          <Field label="Início da exibição" required>
            <input
              name="starts_at"
              type="date"
              required
              defaultValue={
                submitted?.starts_at ?? toDateInputValue(notice?.starts_at)
              }
              className={cls("starts_at")}
            />
          </Field>
          <Field label="Expiração" required>
            <input
              name="ends_at"
              type="date"
              required
              defaultValue={
                submitted?.ends_at ?? toDateInputValue(notice?.ends_at)
              }
              className={cls("ends_at")}
            />
          </Field>
        </div>

        <label className="flex items-center gap-2 text-sm text-gray-600">
          <input
            type="checkbox"
            name="is_active"
            defaultChecked={submitted?.is_active ?? notice?.is_active ?? true}
            className="rounded border-gray-300 text-primary focus:ring-gold/30"
          />
          Aviso ativo
        </label>
      </section>

      <section className="bg-gray-50 rounded-2xl border border-gray-200 p-6 space-y-5">
        <h3 className="font-serif font-bold text-primary text-base">
          Conteúdo
        </h3>
        <Field label="Corpo do aviso" required>
          <div
            className={
              state?.field === "body" ? "rounded-lg ring-2 ring-red-200" : ""
            }
          >
            <RichTextEditor
              content={notice?.body ?? ""}
              onChange={setEditorContent}
              placeholder="Escreva o aviso aqui…"
            />
          </div>
        </Field>
      </section>

      <div className="flex items-center gap-4">
        <button
          type="submit"
          disabled={pending}
          className="flex items-center gap-2 px-6 py-2.5 bg-primary text-white rounded-xl text-sm font-semibold hover:bg-primary-dark disabled:opacity-60 transition-colors"
        >
          {pending ? (
            <Loader2 size={15} className="animate-spin" />
          ) : (
            <Save size={15} />
          )}
          {isEdit ? "Salvar alterações" : "Criar aviso"}
        </button>

        {isEdit && <DeleteButton noticeId={notice.id} />}
      </div>
    </form>
  );
}

function DeleteButton({ noticeId }) {
  const [confirm, setConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const router = useRouter();

  async function handle() {
    setLoading(true);
    setError(null);
    const result = await deleteNoticeAction(noticeId);
    if (result?.error) {
      setError(result.error);
      setLoading(false);
    } else {
      router.push("/portal/avisos");
    }
  }

  return (
    <div className="flex items-center gap-2">
      {!confirm ? (
        <button
          type="button"
          onClick={() => setConfirm(true)}
          className="flex items-center gap-2 px-5 py-2.5 border border-gray-200 text-gray-500 rounded-xl text-sm font-semibold hover:border-red-300 hover:text-red-500 transition-colors"
        >
          <Trash2 size={14} /> Excluir aviso
        </button>
      ) : (
        <>
          <span className="text-xs text-gray-500">Confirmar exclusão?</span>
          <button
            type="button"
            onClick={handle}
            disabled={loading}
            className="flex items-center gap-1.5 px-4 py-2 bg-red-600 text-white rounded-lg text-xs font-semibold hover:bg-red-700 disabled:opacity-60 transition-colors"
          >
            {loading ? (
              <Loader2 size={13} className="animate-spin" />
            ) : (
              <Trash2 size={13} />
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
        </>
      )}
      {error && <span className="text-xs text-red-500">{error}</span>}
    </div>
  );
}
