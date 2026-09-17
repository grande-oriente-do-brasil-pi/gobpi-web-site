"use client";

import { useActionState, useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Loader2,
  Save,
  Trash2,
  ImagePlus,
  Plus,
  Star,
} from "lucide-react";
import {
  createConvenioAction,
  updateConvenioAction,
  deleteConvenioAction,
} from "@/app/actions/convenios";
import { INPUT, INPUT_ERROR, Field } from "./member-fields";
import { img } from "@/lib/images";
import { CONVENIO_CATEGORIES_ALPHABETICAL } from "@/lib/convenioCategories";

function emptyAddress(isPrimary = false) {
  return { label: "", address: "", city: "", phone: "", is_primary: isPrimary };
}

export default function ConvenioForm({ convenio }) {
  const isEdit = !!convenio;
  const action = isEdit ? updateConvenioAction : createConvenioAction;
  const [state, formAction] = useActionState(action, null);
  const [pending, startTransition] = useTransition();
  const [logoFileName, setLogoFileName] = useState("");
  const [addresses, setAddresses] = useState(
    convenio?.addresses?.length
      ? convenio.addresses.map((a) => ({ ...a }))
      : [emptyAddress(true)],
  );
  const router = useRouter();

  const submitted = state?.values;

  function val(name, fallback = "") {
    if (submitted && submitted[name] !== undefined)
      return submitted[name] ?? fallback;
    return convenio?.[name] ?? fallback;
  }

  useEffect(() => {
    if (state?.success) {
      router.push("/portal/convenios");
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

  function updateAddress(index, field, value) {
    setAddresses((prev) =>
      prev.map((a, i) => (i === index ? { ...a, [field]: value } : a)),
    );
  }

  function addAddress() {
    setAddresses((prev) => [...prev, emptyAddress()]);
  }

  function removeAddress(index) {
    setAddresses((prev) => prev.filter((_, i) => i !== index));
  }

  function setPrimaryAddress(index) {
    setAddresses((prev) =>
      prev.map((a, i) => ({ ...a, is_primary: i === index })),
    );
  }

  function handleSubmit(e) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    formData.set("addresses", JSON.stringify(addresses));
    startTransition(() => formAction(formData));
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8 max-w-2xl mx-auto">
      {isEdit && <input type="hidden" name="id" value={convenio.id} />}

      {state?.error && (
        <div className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-red-600 text-sm">
          <AlertCircle size={15} className="flex-shrink-0" />
          {state.error}
        </div>
      )}

      {/* Dados básicos */}
      <section className="bg-gray-50 rounded-2xl border border-gray-200 p-6 space-y-5">
        <h3 className="font-serif font-bold text-primary text-base">
          Dados básicos
        </h3>

        <Field label="Nome do convênio" required>
          <input
            name="name"
            type="text"
            required
            defaultValue={val("name")}
            className={cls("name")}
          />
        </Field>

        <Field label="Logo">
          {convenio?.logo_url && !logoFileName && (
            <div className="flex items-center gap-3 mb-2">
              <img
                src={img(convenio.logo_url)}
                alt="Logo atual"
                className="w-12 h-12 object-contain border border-gray-200 rounded-lg bg-white"
              />
              <span className="text-xs text-gray-400">Logo atual</span>
            </div>
          )}
          <label
            className={`flex flex-col items-center justify-center w-full border-2 border-dashed rounded-xl px-4 py-6 cursor-pointer hover:border-gold hover:bg-gold/5 transition-colors ${
              state?.field === "logo" ? "border-red-400" : "border-gray-200"
            }`}
          >
            {logoFileName ? (
              <span className="text-sm font-medium text-primary">
                {logoFileName}
              </span>
            ) : (
              <>
                <ImagePlus size={20} className="text-gray-300 mb-1" />
                <span className="text-sm text-gray-400">
                  Clique para selecionar a logo
                </span>
              </>
            )}
            <input
              name="logo"
              type="file"
              accept="image/png,image/jpeg,.png,.jpg,.jpeg"
              onChange={(e) => setLogoFileName(e.target.files?.[0]?.name ?? "")}
              className="sr-only"
            />
          </label>
          <p className="text-xs text-gray-400 mt-1">
            PNG ou JPEG. O arquivo será renomeado automaticamente com base no
            nome do convênio.
          </p>
        </Field>

        <Field label="Categoria" required>
          <select
            name="category"
            defaultValue={val("category")}
            required
            className={cls("category")}
          >
            <option value="">Selecione...</option>
            {CONVENIO_CATEGORIES_ALPHABETICAL.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Desconto / benefício" required>
          <textarea
            name="discount"
            rows={3}
            required
            defaultValue={val("discount")}
            placeholder="Ex: 20% em serviços (exceto terceirizados)"
            className={`${cls("discount")} resize-y`}
          />
        </Field>

        <label className="flex items-center gap-2 text-sm text-gray-600">
          <input
            type="checkbox"
            name="is_active"
            defaultChecked={val("is_active", true)}
            className="rounded border-gray-300 text-primary focus:ring-gold/30"
          />
          Convênio ativo (visível na página pública)
        </label>
      </section>

      {/* Contato */}
      <section className="bg-gray-50 rounded-2xl border border-gray-200 p-6 space-y-5">
        <h3 className="font-serif font-bold text-primary text-base">Contato</h3>
        <Field label="Telefone">
          <input
            name="phone"
            type="tel"
            defaultValue={val("phone")}
            placeholder="(86) 99999-9999"
            className={INPUT}
          />
        </Field>
        <Field label="Site">
          <input
            name="website_url"
            type="url"
            defaultValue={val("website_url")}
            placeholder="https://..."
            className={INPUT}
          />
        </Field>
      </section>

      {/* Endereços / filiais */}
      <section className="bg-gray-50 rounded-2xl border border-gray-200 p-6 space-y-5">
        <div className="flex items-center justify-between">
          <h3 className="font-serif font-bold text-primary text-base">
            Endereços / filiais
          </h3>
          <button
            type="button"
            onClick={addAddress}
            className="flex items-center gap-1.5 text-xs font-semibold text-gold hover:text-gold-dark transition-colors"
          >
            <Plus size={13} /> Adicionar filial
          </button>
        </div>

        <div className="space-y-4">
          {addresses.map((addr, i) => (
            <div
              key={i}
              className="bg-white rounded-xl border border-gray-200 p-4 space-y-3"
            >
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setPrimaryAddress(i)}
                  className={`flex items-center gap-1.5 text-xs font-semibold transition-colors ${
                    addr.is_primary
                      ? "text-gold"
                      : "text-gray-400 hover:text-gold"
                  }`}
                >
                  <Star size={12} fill={addr.is_primary ? "currentColor" : "none"} />
                  {addr.is_primary ? "Endereço principal" : "Tornar principal"}
                </button>
                {addresses.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeAddress(i)}
                    className="text-gray-300 hover:text-red-500 transition-colors"
                  >
                    <Trash2 size={14} />
                  </button>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  value={addr.label}
                  onChange={(e) => updateAddress(i, "label", e.target.value)}
                  placeholder="Rótulo (ex: Unidade Centro)"
                  className={INPUT}
                />
                <input
                  type="text"
                  value={addr.city}
                  onChange={(e) => updateAddress(i, "city", e.target.value)}
                  placeholder="Cidade"
                  className={INPUT}
                />
              </div>
              <textarea
                value={addr.address}
                onChange={(e) => updateAddress(i, "address", e.target.value)}
                rows={2}
                placeholder="Endereço completo"
                className={`${INPUT} resize-y`}
              />
              <input
                type="tel"
                value={addr.phone}
                onChange={(e) => updateAddress(i, "phone", e.target.value)}
                placeholder="Telefone da filial (opcional)"
                className={INPUT}
              />
            </div>
          ))}
        </div>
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
          {isEdit ? "Salvar alterações" : "Criar convênio"}
        </button>

        {isEdit && <DeleteButton convenioId={convenio.id} />}
      </div>
    </form>
  );
}

function DeleteButton({ convenioId }) {
  const [confirm, setConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const router = useRouter();

  async function handle() {
    setLoading(true);
    setError(null);
    const result = await deleteConvenioAction(convenioId);
    if (result?.error) {
      setError(result.error);
      setLoading(false);
    } else {
      router.push("/portal/convenios");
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
          <Trash2 size={14} /> Excluir convênio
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
