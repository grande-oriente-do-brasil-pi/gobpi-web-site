"use client";

import { useActionState, useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, Eye, EyeOff, Loader2, Save } from "lucide-react";
import { createSemiannualWordAction } from "@/app/actions/semiannual-words";
import { INPUT, INPUT_ERROR, Field } from "./member-fields";

export default function SemiannualWordForm() {
  const [state, formAction] = useActionState(
    createSemiannualWordAction,
    null,
  );
  const [pending, startTransition] = useTransition();
  const [showWord, setShowWord] = useState(false);
  const router = useRouter();

  useEffect(() => {
    if (state?.success) {
      router.push("/portal/palavra-semestral");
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

  function cls(name) {
    return `${INPUT} ${state?.field === name ? INPUT_ERROR : ""}`;
  }

  function handleSubmit(e) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    startTransition(() => formAction(formData));
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8 max-w-2xl mx-auto">
      {state?.error && (
        <div className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-red-600 text-sm">
          <AlertCircle size={15} className="flex-shrink-0" /> {state.error}
        </div>
      )}

      <section className="bg-gray-50 rounded-2xl border border-gray-200 p-6 space-y-5">
        <h3 className="font-serif font-bold text-primary text-base">
          Palavra Semestral
        </h3>

        <Field label="Semestre" required>
          <input
            name="semester"
            type="text"
            required
            pattern="\d{4}-[12]"
            defaultValue={state?.values?.semester ?? ""}
            placeholder="Ex: 2026-2"
            className={cls("semester")}
          />
        </Field>

        <Field label="Palavra" required>
          <div className="relative">
            <input
              name="word"
              type={showWord ? "text" : "password"}
              required
              minLength={5}
              placeholder="Palavra secreta do semestre"
              className={`${cls("word")} pr-10`}
            />
            <button
              type="button"
              onClick={() => setShowWord((v) => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              tabIndex={-1}
              aria-label={showWord ? "Ocultar palavra" : "Mostrar palavra"}
            >
              {showWord ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </Field>
      </section>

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
        Criar palavra
      </button>
    </form>
  );
}
