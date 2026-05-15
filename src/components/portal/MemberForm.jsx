"use client";

import { useActionState } from "react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { AlertCircle, Loader2, Save } from "lucide-react";
import { createMemberAction, updateMemberAction } from "@/app/actions/members";

const DEGREES = ["Aprendiz", "Companheiro", "Mestre"];

export default function MemberForm({ member }) {
  const isEdit = !!member;
  const action = isEdit ? updateMemberAction : createMemberAction;
  const [state, formAction, isPending] = useActionState(action, null);
  const router = useRouter();

  useEffect(() => {
    if (state?.success) {
      router.push("/portal/macons");
      router.refresh();
    }
  }, [state, router]);

  return (
    <form action={formAction} className="bg-gray-50 rounded-2xl border border-gray-200 p-6 space-y-5 max-w-lg mx-auto">
      {isEdit && <input type="hidden" name="id" value={member.id} />}

      {state?.error && (
        <div className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-red-600 text-sm">
          <AlertCircle size={15} className="flex-shrink-0" />
          {state.error}
        </div>
      )}

      {!isEdit && (
        <div>
          <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
            CIM <span className="text-red-400">*</span>
          </label>
          <input
            name="id"
            type="text"
            required
            placeholder="Ex: 297994"
            defaultValue=""
            className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm text-primary focus:outline-none focus:ring-2 focus:ring-gold/30 focus:border-gold transition-colors bg-white"
          />
        </div>
      )}

      <div>
        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
          Nome completo <span className="text-red-400">*</span>
        </label>
        <input
          name="name"
          type="text"
          required
          defaultValue={member?.name ?? ""}
          className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm text-primary focus:outline-none focus:ring-2 focus:ring-gold/30 focus:border-gold transition-colors bg-white"
        />
      </div>

      <div>
        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
          Grau <span className="text-red-400">*</span>
        </label>
        <select
          name="degree"
          defaultValue={member?.degree ?? ""}
          required
          className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm text-primary focus:outline-none focus:ring-2 focus:ring-gold/30 focus:border-gold transition-colors bg-white"
        >
          <option value="">Selecione...</option>
          {DEGREES.map((d) => (
            <option key={d} value={d}>{d}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
          Status
        </label>
        <select
          name="status"
          defaultValue={member?.status ?? "active"}
          className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm text-primary focus:outline-none focus:ring-2 focus:ring-gold/30 focus:border-gold transition-colors bg-white"
        >
          <option value="active">Ativo</option>
          <option value="inactive">Inativo</option>
        </select>
      </div>

      <div>
        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
          Telefone
        </label>
        <input
          name="telephone_number"
          type="tel"
          defaultValue={member?.telephone_number ?? ""}
          placeholder="(86) 99999-9999"
          className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm text-primary focus:outline-none focus:ring-2 focus:ring-gold/30 focus:border-gold transition-colors bg-white"
        />
      </div>

      <div>
        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
          E-mail
        </label>
        <input
          name="email"
          type="email"
          defaultValue={member?.email ?? ""}
          placeholder="irmao@exemplo.com"
          className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm text-primary focus:outline-none focus:ring-2 focus:ring-gold/30 focus:border-gold transition-colors bg-white"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        {[
          { name: "initiation_date", label: "Data de Iniciação" },
          { name: "elevation_date", label: "Data de Elevação" },
          { name: "exaltation_date", label: "Data de Exaltação" },
          { name: "installation_date", label: "Data de Instalação" },
        ].map(({ name, label }) => (
          <div key={name}>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
              {label}
            </label>
            <input
              name={name}
              type="date"
              defaultValue={member?.[name] ? String(member[name]).slice(0, 10) : ""}
              className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm text-primary focus:outline-none focus:ring-2 focus:ring-gold/30 focus:border-gold transition-colors bg-white"
            />
          </div>
        ))}
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="flex items-center gap-2 px-6 py-2.5 bg-primary text-white rounded-xl text-sm font-semibold hover:bg-primary-dark disabled:opacity-60 transition-colors"
      >
        {isPending ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
        {isEdit ? "Salvar alterações" : "Cadastrar membro"}
      </button>
    </form>
  );
}
