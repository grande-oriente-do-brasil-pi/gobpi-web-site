"use client";

import { useActionState, useState, useEffect } from "react";
import { Save, Loader2, AlertCircle, CheckCircle, Eye, EyeOff } from "lucide-react";
import { updateProfileAction, changePasswordAction } from "@/app/actions/account";
import { DEGREES, INPUT, INPUT_ERROR, Field, ReadOnlyField } from "./member-fields";

const STATUS_LABEL = { active: "Ativo", inactive: "Inativo", suspended: "Suspenso" };
const STATUS_CLASS = {
  active: "bg-green-50 text-green-700",
  inactive: "bg-red-50 text-red-600",
  suspended: "bg-yellow-50 text-yellow-700",
};

export default function AccountForm({ member, lodges = [], gobPosition }) {
  return (
    <div className="space-y-8 max-w-2xl mx-auto">
      <ProfileSection member={member} isAdmin={!!gobPosition} />
      <LodgesSection lodges={lodges} />
      <PasswordSection />
    </div>
  );
}

function ProfileSection({ member, isAdmin }) {
  const [state, formAction, isPending] = useActionState(updateProfileAction, null);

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
    return member?.[name] ?? fallback;
  }

  function cls(name) {
    return `${INPUT} ${state?.field === name ? INPUT_ERROR : ""}`;
  }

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

      <form action={formAction} className="space-y-5">
        <div className="grid grid-cols-2 gap-4">
          <Field label="CIM">
            <div className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm text-gray-400 bg-gray-100 font-mono select-none">
              {member.id}
            </div>
          </Field>
          <Field label="Status">
            <div className="flex items-center h-10">
              <span className={`px-3 py-1 rounded-full text-xs font-semibold ${STATUS_CLASS[member.status] ?? "bg-gray-100 text-gray-600"}`}>
                {STATUS_LABEL[member.status] ?? member.status}
              </span>
            </div>
          </Field>
        </div>

        <Field label="Nome completo" required>
          <input name="name" type="text" required defaultValue={val("name")} className={cls("name")} />
        </Field>

        <Field label="Grau">
          {isAdmin ? (
            <select name="degree" defaultValue={val("degree")} className={cls("degree")}>
              <option value="">Selecione...</option>
              {DEGREES.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
          ) : (
            <ReadOnlyField value={member.degree} />
          )}
        </Field>

        <Field label="Título / Tratamento">
          {isAdmin ? (
            <input name="title" type="text" defaultValue={val("title")} placeholder="Ex: Ilmo. Ir." className={cls("title")} />
          ) : (
            <ReadOnlyField value={member.title} />
          )}
        </Field>

        <div className="grid grid-cols-2 gap-4">
          <Field label="E-mail">
            <input name="email" type="email" defaultValue={val("email")} placeholder="seu@email.com" className={cls("email")} />
          </Field>
          <Field label="Telefone">
            <input name="telephone_number" type="tel" defaultValue={val("telephone_number")} placeholder="(86) 99999-9999" className={cls("telephone_number")} />
          </Field>
        </div>

        <div className="border-t border-gray-200 pt-5">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-4">Datas maçônicas</p>
          <div className="grid grid-cols-2 gap-4">
            {[
              { name: "initiation_date",   label: "Iniciação" },
              { name: "elevation_date",    label: "Elevação" },
              { name: "exaltation_date",   label: "Exaltação" },
              { name: "installation_date", label: "Instalação" },
            ].map(({ name, label }) => {
              const raw = val(name);
              const iso = raw ? String(raw).slice(0, 10) : "";
              return (
                <Field key={name} label={label}>
                  {isAdmin ? (
                    <input name={name} type="date" defaultValue={iso} className={cls(name)} />
                  ) : (
                    <ReadOnlyField value={iso ? iso.split("-").reverse().join("/") : null} />
                  )}
                </Field>
              );
            })}
          </div>
        </div>

        <Field label="Observações">
          <textarea name="obs" rows={3} defaultValue={val("obs")} placeholder="Notas ou informações adicionais..." className={`${cls("obs")} resize-y`} />
        </Field>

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

function LodgesSection({ lodges }) {
  return (
    <section className="bg-gray-50 rounded-2xl border border-gray-200 p-6 space-y-4">
      <h3 className="font-serif font-bold text-primary text-base">Lojas</h3>
      {lodges.length === 0 ? (
        <p className="text-sm text-gray-400">Nenhuma loja vinculada.</p>
      ) : (
        <div className="divide-y divide-gray-100">
          {lodges.map((l) => (
            <div key={l.id} className="flex items-center justify-between py-3 first:pt-0 last:pb-0">
              <div>
                <span className="text-sm font-medium text-primary">
                  {l.is_primary && <span className="text-gold font-bold mr-1">★</span>}
                  {l.name}
                </span>
                {l.position && <span className="ml-2 text-xs text-gray-400">({l.position})</span>}
              </div>
              <span className="font-mono text-xs text-gray-400">#{l.id}</span>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

function PasswordSection() {
  const [state, formAction, isPending] = useActionState(changePasswordAction, null);
  const [show, setShow] = useState({ current: false, new: false, confirm: false });
  const toggle = (field) => setShow((s) => ({ ...s, [field]: !s[field] }));

  useEffect(() => {
    if (state?.field) {
      const el = document.querySelector(`[name="${state.field}"]`);
      el?.focus();
      el?.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [state]);

  function cls(name) {
    return `${INPUT} pr-10 ${state?.field === name ? INPUT_ERROR : ""}`;
  }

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
          { name: "current_password", label: "Senha atual",          field: "current" },
          { name: "new_password",     label: "Nova senha",           field: "new" },
          { name: "confirm_password", label: "Confirmar nova senha", field: "confirm" },
        ].map(({ name, label, field }) => (
          <div key={name}>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
              {label}
            </label>
            <div className="relative">
              <input name={name} type={show[field] ? "text" : "password"} required className={cls(name)} />
              <button type="button" onClick={() => toggle(field)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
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
