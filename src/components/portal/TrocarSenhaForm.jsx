"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { AlertCircle, Eye, EyeOff, Loader2, ShieldCheck } from "lucide-react";
import { changePasswordAction } from "@/app/actions/account";
import { INPUT, INPUT_ERROR } from "./member-fields";

const FIELDS = [
  { name: "current_password", label: "Senha atual (temporária)", field: "current" },
  { name: "new_password", label: "Nova senha", field: "new" },
  { name: "confirm_password", label: "Confirmar nova senha", field: "confirm" },
];

export default function TrocarSenhaForm() {
  const [state, formAction, isPending] = useActionState(changePasswordAction, null);
  const [show, setShow] = useState({ current: false, new: false, confirm: false });
  const [finishing, setFinishing] = useState(false);
  const { update } = useSession();
  const router = useRouter();
  const finishedRef = useRef(false);

  const toggle = (field) => setShow((s) => ({ ...s, [field]: !s[field] }));

  useEffect(() => {
    if (state?.field) {
      const el = document.querySelector(`[name="${state.field}"]`);
      el?.focus();
      el?.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [state]);

  useEffect(() => {
    if (!state?.success || finishedRef.current) return;
    finishedRef.current = true;
    setFinishing(true);
    (async () => {
      await update({ mustChangePassword: false });
      router.push("/portal");
      router.refresh();
    })();
  }, [state]);

  function cls(name) {
    return `${INPUT} pr-10 ${state?.field === name ? INPUT_ERROR : ""}`;
  }

  return (
    <div className="bg-white rounded-2xl shadow-2xl p-8">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center flex-shrink-0">
          <ShieldCheck size={18} className="text-gold" />
        </div>
        <div>
          <p className="font-semibold text-primary text-sm">Troca obrigatória de senha</p>
          <p className="text-gray-400 text-xs">
            Sua senha atual é temporária. Defina uma nova para continuar.
          </p>
        </div>
      </div>

      {state?.error && (
        <div className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-red-600 text-sm mb-5">
          <AlertCircle size={15} className="flex-shrink-0" /> {state.error}
        </div>
      )}

      <form action={formAction} className="space-y-4">
        {FIELDS.map(({ name, label, field }) => (
          <div key={name}>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
              {label}
            </label>
            <div className="relative">
              <input
                name={name}
                type={show[field] ? "text" : "password"}
                required
                className={cls(name)}
              />
              <button
                type="button"
                onClick={() => toggle(field)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                tabIndex={-1}
                aria-label={show[field] ? "Ocultar senha" : "Mostrar senha"}
              >
                {show[field] ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
          </div>
        ))}

        <button
          type="submit"
          disabled={isPending || finishing}
          className="w-full flex items-center justify-center gap-2 bg-primary hover:bg-primary-light text-white py-3 rounded-lg font-semibold transition-colors disabled:opacity-60"
        >
          {isPending || finishing ? (
            <Loader2 size={16} className="animate-spin" />
          ) : (
            <ShieldCheck size={16} />
          )}
          {finishing ? "Concluindo..." : "Definir nova senha"}
        </button>
      </form>
    </div>
  );
}
