"use client";

import { useActionState, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, Loader2, Save, RotateCcw } from "lucide-react";
import {
  createMemberAction,
  updateMemberAction,
  resetPasswordAction,
} from "@/app/actions/members";
import { DEGREES, GOB_POSITIONS, INPUT, INPUT_ERROR, Field } from "./member-fields";
import { normalize } from "@/lib/normalize";

export default function MemberForm({
  member,
  allLodges = [],
  memberLodges = [],
  gobPositions = [],
}) {
  const isEdit = !!member;
  const action = isEdit ? updateMemberAction : createMemberAction;
  const [state, formAction, isPending] = useActionState(action, null);
  const router = useRouter();

  const [selectedLodges, setSelectedLodges] = useState(
    memberLodges.map((l) => ({
      lodge_id: l.id,
      is_primary: l.is_primary,
      position: l.position ?? "",
    })),
  );

  useEffect(() => {
    if (state?.success) {
      router.push("/portal/macons");
      router.refresh();
    }
  }, [state, router]);

  // Se a submissão falhar, o React reseta os campos não controlados para o
  // defaultValue atual — reidratamos com o que foi enviado (`state.values`)
  // para não perder o que já tinha sido preenchido.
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

  function toggleLodge(lodgeId) {
    setSelectedLodges((prev) => {
      const exists = prev.find((l) => l.lodge_id === lodgeId);
      if (exists) return prev.filter((l) => l.lodge_id !== lodgeId);
      return [
        ...prev,
        { lodge_id: lodgeId, is_primary: prev.length === 0, position: "" },
      ];
    });
  }

  function setPrimary(lodgeId) {
    setSelectedLodges((prev) =>
      prev.map((l) => ({ ...l, is_primary: l.lodge_id === lodgeId })),
    );
  }

  function setPosition(lodgeId, value) {
    setSelectedLodges((prev) =>
      prev.map((l) => (l.lodge_id === lodgeId ? { ...l, position: value } : l)),
    );
  }

  return (
    <form action={formAction} className="space-y-8 max-w-2xl mx-auto">
      {isEdit && <input type="hidden" name="id" value={member.id} />}

      {selectedLodges.map((l) => (
        <span key={l.lodge_id}>
          <input type="hidden" name="lodge_ids" value={l.lodge_id} />
          {l.is_primary && (
            <input type="hidden" name="lodge_primary" value={l.lodge_id} />
          )}
          <input
            type="hidden"
            name={`lodge_position_${l.lodge_id}`}
            value={l.position}
          />
        </span>
      ))}

      {state?.error && (
        <div className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-red-600 text-sm">
          <AlertCircle size={15} className="flex-shrink-0" /> {state.error}
        </div>
      )}

      {/* Dados básicos */}
      <section className="bg-gray-50 rounded-2xl border border-gray-200 p-6 space-y-5">
        <h3 className="font-serif font-bold text-primary text-base">
          Dados básicos
        </h3>

        {isEdit ? (
          <Field label="CIM">
            <div className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm text-gray-400 bg-gray-100 font-mono select-none">
              {member.id}
            </div>
          </Field>
        ) : (
          <Field label="CIM" required>
            <input
              name="id"
              type="text"
              required
              placeholder="Ex: 297994"
              defaultValue={val("id")}
              className={cls("id")}
            />
          </Field>
        )}

        <Field label="Nome completo" required>
          <input
            name="name"
            type="text"
            required
            defaultValue={val("name")}
            className={cls("name")}
          />
        </Field>

        <div className="grid grid-cols-2 gap-4">
          <Field label="Grau" required>
            <select
              name="degree"
              defaultValue={val("degree")}
              required
              className={cls("degree")}
            >
              <option value="">Selecione...</option>
              {DEGREES.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Status">
            <select
              name="status"
              defaultValue={val("status", "active")}
              className={INPUT}
            >
              <option value="active">Ativo</option>
              <option value="inactive">Inativo</option>
              <option value="suspended">Suspenso</option>
            </select>
          </Field>
        </div>

        <Field label="Título / Tratamento">
          <input
            name="title"
            type="text"
            defaultValue={val("title")}
            placeholder="Ex: Ilmo. Ir."
            className={INPUT}
          />
        </Field>

        <div className="grid grid-cols-2 gap-4">
          <Field label="E-mail">
            <input
              name="email"
              type="email"
              defaultValue={val("email")}
              placeholder="irmao@exemplo.com"
              className={INPUT}
            />
          </Field>
          <Field label="Telefone">
            <input
              name="telephone_number"
              type="tel"
              defaultValue={val("telephone_number")}
              placeholder="(86) 99999-9999"
              className={INPUT}
            />
          </Field>
        </div>
      </section>

      {/* Datas maçônicas */}
      <section className="bg-gray-50 rounded-2xl border border-gray-200 p-6 space-y-5">
        <h3 className="font-serif font-bold text-primary text-base">
          Datas maçônicas
        </h3>
        <div className="grid grid-cols-2 gap-4">
          {[
            { name: "initiation_date", label: "Iniciação" },
            { name: "elevation_date", label: "Elevação" },
            { name: "exaltation_date", label: "Exaltação" },
            { name: "installation_date", label: "Instalação" },
          ].map(({ name, label }) => (
            <Field key={name} label={label}>
              <input
                name={name}
                type="date"
                defaultValue={val(name) ? String(val(name)).slice(0, 10) : ""}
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

      {/* Cargos GOB-PI */}
      <section className="bg-gray-50 rounded-2xl border border-gray-200 p-6 space-y-5">
        <h3 className="font-serif font-bold text-primary text-base">
          Cargos no GOB-PI
        </h3>
        {/* Cargos fora da lista padrão (ex.: cadastrados via seed/API) também
            aparecem, para não serem apagados ao salvar o formulário. */}
        <Field label="Cargos">
          <div className="grid gap-2 sm:grid-cols-2">
            {[
              ...GOB_POSITIONS,
              ...gobPositions.filter((p) => !GOB_POSITIONS.includes(p)),
            ].map((p) => (
              <label
                key={p}
                className="flex items-start gap-2 text-sm text-gray-600"
              >
                <input
                  type="checkbox"
                  name="gob_positions"
                  value={p}
                  defaultChecked={val("gob_positions", gobPositions).includes(
                    p,
                  )}
                  className="mt-0.5 rounded border-gray-300 text-primary focus:ring-gold/30"
                />
                {p}
              </label>
            ))}
          </div>
        </Field>
      </section>

      {/* Observações */}
      <section className="bg-gray-50 rounded-2xl border border-gray-200 p-6 space-y-5">
        <h3 className="font-serif font-bold text-primary text-base">
          Observações
        </h3>
        <Field label="Notas">
          <textarea
            name="obs"
            rows={4}
            defaultValue={val("obs")}
            placeholder="Informações adicionais sobre o membro..."
            className={`${INPUT} resize-y`}
          />
        </Field>
      </section>

      <div className="flex items-center gap-4">
        <button
          type="submit"
          disabled={isPending}
          className="flex items-center gap-2 px-6 py-2.5 bg-primary text-white rounded-xl text-sm font-semibold hover:bg-primary-dark disabled:opacity-60 transition-colors"
        >
          {isPending ? (
            <Loader2 size={15} className="animate-spin" />
          ) : (
            <Save size={15} />
          )}
          {isEdit ? "Salvar alterações" : "Cadastrar membro"}
        </button>

        {isEdit && <ResetPasswordButton memberId={member.id} />}
      </div>
    </form>
  );
}

function LodgesSection({
  allLodges,
  selectedLodges,
  onToggle,
  onSetPrimary,
  onSetPosition,
}) {
  const [search, setSearch] = useState("");

  const q = normalize(search);
  const availableToAdd = allLodges.filter(
    (l) =>
      !selectedLodges.some((s) => s.lodge_id === l.id) &&
      (normalize(l.name).includes(q) ||
        (l.city && normalize(l.city).includes(q))),
  );

  return (
    <section className="bg-gray-50 rounded-2xl border border-gray-200 p-6 space-y-4">
      <h3 className="font-serif font-bold text-primary text-base">Lojas</h3>

      {selectedLodges.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">
            Vinculadas
          </p>
          {selectedLodges.map((sel) => {
            const lodge = allLodges.find((l) => l.id === sel.lodge_id);
            if (!lodge) return null;
            return (
              <div
                key={sel.lodge_id}
                className="rounded-xl border border-gold bg-gold/5 p-4 space-y-3"
              >
                <div className="flex items-center gap-3">
                  <span className="font-medium text-sm text-primary flex-1">
                    {sel.is_primary && (
                      <span className="text-gold font-bold mr-1">★</span>
                    )}
                    {lodge.name}
                    <span className="text-gray-400 font-normal ml-2 text-xs">
                      {lodge.city} — {lodge.rite}
                    </span>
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

      <div className="space-y-2">
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">
          Adicionar loja
        </p>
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
              <p className="px-4 py-3 text-sm text-gray-400">
                Nenhuma loja encontrada.
              </p>
            ) : (
              availableToAdd.map((lodge) => (
                <button
                  key={lodge.id}
                  type="button"
                  onClick={() => {
                    onToggle(lodge.id);
                    setSearch("");
                  }}
                  className="w-full flex items-center justify-between px-4 py-3 text-sm text-left hover:bg-gold/5 hover:text-gold transition-colors border-b border-gray-50 last:border-0"
                >
                  <span>
                    <span className="font-medium text-primary">
                      {lodge.name}
                    </span>
                    <span className="text-gray-400 ml-2 text-xs">
                      {lodge.city} — {lodge.rite}
                    </span>
                  </span>
                  <span className="text-gold text-xs font-semibold ml-4">
                    + Adicionar
                  </span>
                </button>
              ))
            )}
          </div>
        )}
      </div>
    </section>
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
      else {
        setDone(true);
        setConfirm(false);
      }
    } catch {
      setError("Erro inesperado.");
    } finally {
      setLoading(false);
    }
  }

  if (done)
    return (
      <span className="text-sm text-green-600 font-medium">
        Senha resetada.
      </span>
    );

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
            {loading ? (
              <Loader2 size={13} className="animate-spin" />
            ) : (
              <RotateCcw size={13} />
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
