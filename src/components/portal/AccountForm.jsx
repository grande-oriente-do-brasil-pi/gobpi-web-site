"use client";

import { useActionState, useState } from "react";
import { Save, Loader2, AlertCircle, CheckCircle, Eye, EyeOff } from "lucide-react";
import { updateProfileAction, changePasswordAction } from "@/app/actions/account";

const INPUT = "w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm text-primary focus:outline-none focus:ring-2 focus:ring-gold/30 focus:border-gold transition-colors bg-white";

export default function AccountForm({ member }) {
  return (
    <div className="space-y-8 max-w-lg mx-auto">
      <ProfileSection member={member} />
      <PasswordSection />
    </div>
  );
}

function ProfileSection({ member }) {
  const [state, formAction, isPending] = useActionState(updateProfileAction, null);

  return (
    <section className="bg-gray-50 rounded-2xl border border-gray-200 p-6 space-y-5">
      <h3 className="font-serif font-bold text-primary text-base">Dados pessoais</h3>

      {state?.error && (
        <div className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-red-600 text-sm">
          <AlertCircle size={14} className="flex-shrink-0" /> {state.error}
        </div>
      )}
      {state?.success && (
        <div className="flex items-center gap-2 bg-green-50 border border-green-200 rounded-lg px-4 py-3 text-green-700 text-sm">
          <CheckCircle size={14} className="flex-shrink-0" /> Dados atualizados com sucesso.
        </div>
      )}

      <form action={formAction} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
            Nome completo <span className="text-red-400">*</span>
          </label>
          <input name="name" type="text" required defaultValue={member.name} className={INPUT} />
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
            E-mail
          </label>
          <input name="email" type="email" defaultValue={member.email ?? ""} placeholder="seu@email.com" className={INPUT} />
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
            Telefone
          </label>
          <input name="telephone_number" type="tel" defaultValue={member.telephone_number ?? ""} placeholder="(86) 99999-9999" className={INPUT} />
        </div>
        <button
          type="submit"
          disabled={isPending}
          className="flex items-center gap-2 px-6 py-2.5 bg-primary text-white rounded-xl text-sm font-semibold hover:bg-primary-dark disabled:opacity-60 transition-colors"
        >
          {isPending ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
          Salvar
        </button>
      </form>
    </section>
  );
}

function PasswordSection() {
  const [state, formAction, isPending] = useActionState(changePasswordAction, null);
  const [show, setShow] = useState({ current: false, new: false, confirm: false });

  const toggle = (field) => setShow((s) => ({ ...s, [field]: !s[field] }));

  return (
    <section className="bg-gray-50 rounded-2xl border border-gray-200 p-6 space-y-5">
      <h3 className="font-serif font-bold text-primary text-base">Alterar senha</h3>

      {state?.error && (
        <div className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-red-600 text-sm">
          <AlertCircle size={14} className="flex-shrink-0" /> {state.error}
        </div>
      )}
      {state?.success && (
        <div className="flex items-center gap-2 bg-green-50 border border-green-200 rounded-lg px-4 py-3 text-green-700 text-sm">
          <CheckCircle size={14} className="flex-shrink-0" /> Senha alterada com sucesso.
        </div>
      )}

      <form action={formAction} className="space-y-4">
        {[
          { name: "current_password", label: "Senha atual", field: "current" },
          { name: "new_password", label: "Nova senha", field: "new" },
          { name: "confirm_password", label: "Confirmar nova senha", field: "confirm" },
        ].map(({ name, label, field }) => (
          <div key={name}>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
              {label}
            </label>
            <div className="relative">
              <input
                name={name}
                type={show[field] ? "text" : "password"}
                required
                className={`${INPUT} pr-10`}
              />
              <button
                type="button"
                onClick={() => toggle(field)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                {show[field] ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
          </div>
        ))}
        <button
          type="submit"
          disabled={isPending}
          className="flex items-center gap-2 px-6 py-2.5 bg-primary text-white rounded-xl text-sm font-semibold hover:bg-primary-dark disabled:opacity-60 transition-colors"
        >
          {isPending ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
          Alterar senha
        </button>
      </form>
    </section>
  );
}
