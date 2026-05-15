"use client";

import { useActionState, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, Loader2, Save, RotateCcw } from "lucide-react";
import { createMemberAction, updateMemberAction, resetPasswordAction } from "@/app/actions/members";

const DEGREES = ["Aprendiz", "Companheiro", "Mestre"];

function LodgesSection({ allLodges, selectedLodges, onToggle, onSetPrimary, onSetPosition }) {
  const [search, setSearch] = useState("");

  const availableToAdd = allLodges.filter(
    (l) =>
      !selectedLodges.some((s) => s.lodge_id === l.id) &&
      (l.name.toLowerCase().includes(search.toLowerCase()) ||
        l.city?.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <section className="bg-gray-50 rounded-2xl border border-gray-200 p-6 space-y-4">
      <h3 className="font-serif font-bold text-primary text-base">Lojas</h3>

      {/* Lojas vinculadas */}
      {selectedLodges.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Vinculadas</p>
          {selectedLodges.map((sel) => {
            const lodge = allLodges.find((l) => l.id === sel.lodge_id);
            if (!lodge) return null;
            return (
              <div key={sel.lodge_id} className="rounded-xl border border-gold bg-gold/5 p-4 space-y-3">
                <div className="flex items-center gap-3">
                  <span className="font-medium text-sm text-primary flex-1">
                    {sel.is_primary && <span className="text-gold font-bold mr-1">★</span>}
                    {lodge.name}
                    <span className="text-gray-400 font-normal ml-2 text-xs">{lodge.city} — {lodge.rite}</span>
                  </span>
                  <label className="flex items-center gap-1.5 text-xs text-gray-500 cursor-pointer">
                    <input
                      type="radio"
                      name="lodge_primary_ui"
                      checked={sel.is_primary}
                      onChange={() => onSetPrimary(sel.lodge_id)}
                      className="accent-gold"
                    />
                    Principal
                  </label>
                  <button
                    type="button"
                    onClick={() => onToggle(sel.lodge_id)}
                    className="text-red-400 hover:text-red-600 text-xs font-semibold transition-colors"
                  >
                    Remover
                  </button>
                </div>
                <input
                  type="text"
                  value={sel.position}
                  onChange={(e) => onSetPosition(sel.lodge_id, e.target.value)}
                  placeholder="Cargo na loja (opcional)"
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm text-primary focus:outline-none focus:ring-2 focus:ring-gold/30 focus:border-gold bg-white"
                />
              </div>
            );
          })}
        </div>
      )}

      {/* Busca para adicionar */}
      <div className="space-y-2">
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Adicionar loja</p>
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar por nome ou cidade..."
          className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm text-primary focus:outline-none focus:ring-2 focus:ring-gold/30 focus:border-gold bg-white"
        />
        {search && (
          <div className="border border-gray-200 rounded-xl bg-white overflow-hidden max-h-52 overflow-y-auto">
            {availableToAdd.length === 0 ? (
              <p className="px-4 py-3 text-sm text-gray-400">Nenhuma loja encontrada.</p>
            ) : (
              availableToAdd.map((lodge) => (
                <button
                  key={lodge.id}
                  type="button"
                  onClick={() => { onToggle(lodge.id); setSearch(""); }}
                  className="w-full flex items-center justify-between px-4 py-3 text-sm text-left hover:bg-gold/5 hover:text-gold transition-colors border-b border-gray-50 last:border-0"
                >
                  <span>
                    <span className="font-medium text-primary">{lodge.name}</span>
                    <span className="text-gray-400 ml-2 text-xs">{lodge.city} — {lodge.rite}</span>
                  </span>
                  <span className="text-gold text-xs font-semibold ml-4">+ Adicionar</span>
                </button>
              ))
            )}
          </div>
        )}
      </div>
    </section>
  );
}

function Field({ label, required, children }) {
  return (
    <div>
      <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
        {label} {required && <span className="text-red-400">*</span>}
      </label>
      {children}
    </div>
  );
}

const INPUT = "w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm text-primary focus:outline-none focus:ring-2 focus:ring-gold/30 focus:border-gold transition-colors bg-white";

export default function MemberForm({ member, allLodges = [], memberLodges = [], gobPosition = null }) {
  const isEdit = !!member;
  const action = isEdit ? updateMemberAction : createMemberAction;
  const [state, formAction, isPending] = useActionState(action, null);
  const router = useRouter();

  // lodges state: [{ lodge_id, is_primary, position }]
  const [selectedLodges, setSelectedLodges] = useState(
    memberLodges.map((l) => ({
      lodge_id: l.id,
      is_primary: l.is_primary,
      position: l.position ?? "",
    }))
  );

  useEffect(() => {
    if (state?.success) {
      router.push("/portal/macons");
      router.refresh();
    }
  }, [state, router]);

  function toggleLodge(lodgeId) {
    setSelectedLodges((prev) => {
      const exists = prev.find((l) => l.lodge_id === lodgeId);
      if (exists) return prev.filter((l) => l.lodge_id !== lodgeId);
      return [...prev, { lodge_id: lodgeId, is_primary: prev.length === 0, position: "" }];
    });
  }

  function setPrimary(lodgeId) {
    setSelectedLodges((prev) =>
      prev.map((l) => ({ ...l, is_primary: l.lodge_id === lodgeId }))
    );
  }

  function setPosition(lodgeId, value) {
    setSelectedLodges((prev) =>
      prev.map((l) => l.lodge_id === lodgeId ? { ...l, position: value } : l)
    );
  }

  return (
    <form action={formAction} className="space-y-8 max-w-2xl mx-auto">
      {isEdit && <input type="hidden" name="id" value={member.id} />}

      {/* Hidden inputs for lodges */}
      {selectedLodges.map((l) => (
        <span key={l.lodge_id}>
          <input type="hidden" name="lodge_ids" value={l.lodge_id} />
          {l.is_primary && <input type="hidden" name="lodge_primary" value={l.lodge_id} />}
          <input type="hidden" name={`lodge_position_${l.lodge_id}`} value={l.position} />
        </span>
      ))}

      {state?.error && (
        <div className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-red-600 text-sm">
          <AlertCircle size={15} className="flex-shrink-0" />
          {state.error}
        </div>
      )}

      {/* Dados básicos */}
      <section className="bg-gray-50 rounded-2xl border border-gray-200 p-6 space-y-5">
        <h3 className="font-serif font-bold text-primary text-base">Dados básicos</h3>

        {!isEdit && (
          <Field label="CIM" required>
            <input name="id" type="text" required placeholder="Ex: 297994" defaultValue="" className={INPUT} />
          </Field>
        )}

        <Field label="Nome completo" required>
          <input name="name" type="text" required defaultValue={member?.name ?? ""} className={INPUT} />
        </Field>

        <div className="grid grid-cols-2 gap-4">
          <Field label="Grau" required>
            <select name="degree" defaultValue={member?.degree ?? ""} required className={INPUT}>
              <option value="">Selecione...</option>
              {DEGREES.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
          </Field>
          <Field label="Status">
            <select name="status" defaultValue={member?.status ?? "active"} className={INPUT}>
              <option value="active">Ativo</option>
              <option value="inactive">Inativo</option>
            </select>
          </Field>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Field label="Telefone">
            <input name="telephone_number" type="tel" defaultValue={member?.telephone_number ?? ""} placeholder="(86) 99999-9999" className={INPUT} />
          </Field>
          <Field label="E-mail">
            <input name="email" type="email" defaultValue={member?.email ?? ""} placeholder="irmao@exemplo.com" className={INPUT} />
          </Field>
        </div>
      </section>

      {/* Datas */}
      <section className="bg-gray-50 rounded-2xl border border-gray-200 p-6 space-y-5">
        <h3 className="font-serif font-bold text-primary text-base">Datas maçônicas</h3>
        <div className="grid grid-cols-2 gap-4">
          {[
            { name: "initiation_date", label: "Data de Iniciação" },
            { name: "elevation_date", label: "Data de Elevação" },
            { name: "exaltation_date", label: "Data de Exaltação" },
            { name: "installation_date", label: "Data de Instalação" },
          ].map(({ name, label }) => (
            <Field key={name} label={label}>
              <input
                name={name}
                type="date"
                defaultValue={member?.[name] ? String(member[name]).slice(0, 10) : ""}
                className={INPUT}
              />
            </Field>
          ))}
        </div>
      </section>

      {/* Lojas */}
      <LodgesSection
        allLodges={allLodges}
        selectedLodges={selectedLodges}
        onToggle={toggleLodge}
        onSetPrimary={setPrimary}
        onSetPosition={setPosition}
      />

      {/* Cargo GOB-PI */}
      <section className="bg-gray-50 rounded-2xl border border-gray-200 p-6 space-y-5">
        <h3 className="font-serif font-bold text-primary text-base">Cargo no GOB-PI</h3>
        <Field label="Cargo">
          <input
            name="gob_position"
            type="text"
            defaultValue={gobPosition ?? ""}
            placeholder="Ex: Secretário de Comunicação e Informática"
            className={INPUT}
          />
        </Field>
      </section>

      <div className="flex items-center gap-4">
        <button
          type="submit"
          disabled={isPending}
          className="flex items-center gap-2 px-6 py-2.5 bg-primary text-white rounded-xl text-sm font-semibold hover:bg-primary-dark disabled:opacity-60 transition-colors"
        >
          {isPending ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
          {isEdit ? "Salvar alterações" : "Cadastrar membro"}
        </button>

        {isEdit && <ResetPasswordButton memberId={member.id} />}
      </div>

    </form>
  );
}

function ResetPasswordButton({ memberId }) {
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState(null);
  const [confirm, setConfirm] = useState(false);

  async function handle() {
    setLoading(true);
    setError(null);
    try {
      const result = await resetPasswordAction(memberId);
      if (result?.error) setError(result.error);
      else { setDone(true); setConfirm(false); }
    } catch {
      setError("Erro inesperado.");
    } finally {
      setLoading(false);
    }
  }

  if (done) return <span className="text-sm text-green-600 font-medium">Senha resetada.</span>;

  return (
    <div className="flex items-center gap-2">
      {!confirm ? (
        <button
          type="button"
          onClick={() => setConfirm(true)}
          className="flex items-center gap-2 px-5 py-2.5 border border-gray-200 text-gray-500 rounded-xl text-sm font-semibold hover:border-red-300 hover:text-red-500 transition-colors"
        >
          <RotateCcw size={14} /> Resetar senha
        </button>
      ) : (
        <>
          <span className="text-xs text-gray-500">Confirmar reset?</span>
          <button
            type="button"
            onClick={handle}
            disabled={loading}
            className="flex items-center gap-1.5 px-4 py-2 bg-red-600 text-white rounded-lg text-xs font-semibold hover:bg-red-700 disabled:opacity-60 transition-colors"
          >
            {loading ? <Loader2 size={13} className="animate-spin" /> : <RotateCcw size={13} />}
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

