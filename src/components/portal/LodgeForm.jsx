"use client";

import { useActionState, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, Loader2, Save, ImagePlus } from "lucide-react";
import { createLodgeAction, updateLodgeAction } from "@/app/actions/lodges";
import { img } from "@/lib/images";

const RITES = [
  "Rito de York",
  "Rito Moderno",
  "Rito Brasileiro",
  "Rito Escocês Antigo e Aceito",
  "Rito Escocês Retificado",
  "Rito Adonhiramita",
  "Rito Schröder",
];
const DAYS = [
  { value: "segunda-feira", label: "Segunda-feira" },
  { value: "terça-feira",   label: "Terça-feira" },
  { value: "quarta-feira",  label: "Quarta-feira" },
  { value: "quinta-feira",  label: "Quinta-feira" },
  { value: "sexta-feira",   label: "Sexta-feira" },
  { value: "sábado",        label: "Sábado" },
];
const FREQUENCIES = [
  { value: "semanal",    label: "Semanal" },
  { value: "quinzenal",  label: "Quinzenal" },
  { value: "mensal",     label: "Mensal" },
];
const REGIONS = [
  { value: "capital", label: "Capital" },
  { value: "sul",     label: "Sul" },
  { value: "norte",   label: "Norte" },
];
const STATES = [
  "AC","AL","AP","AM","BA","CE","DF","ES","GO","MA","MT","MS",
  "MG","PA","PB","PR","PE","PI","RJ","RN","RS","RO","RR","SC",
  "SP","SE","TO",
];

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

const INPUT =
  "w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm text-primary focus:outline-none focus:ring-2 focus:ring-gold/30 focus:border-gold transition-colors bg-white";
const INPUT_ERROR = "border-red-400 focus:ring-red-100 focus:border-red-400";

export default function LodgeForm({ lodge }) {
  const isEdit = !!lodge;
  const action = isEdit ? updateLodgeAction : createLodgeAction;
  const [state, formAction, isPending] = useActionState(action, null);
  const router = useRouter();
  const [logoFileName, setLogoFileName] = useState("");

  useEffect(() => {
    if (state?.success) {
      router.push("/portal/lojas");
      router.refresh();
    }
  }, [state, router]);

  // Se a submissão falhar, o React reseta os campos não controlados para o
  // defaultValue atual — por isso reidratamos com o que foi enviado (`state.values`)
  // em vez de deixar o form voltar aos dados originais/vazios.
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
    return lodge?.[name] ?? fallback;
  }

  function cls(name) {
    return `${INPUT} ${state?.field === name ? INPUT_ERROR : ""}`;
  }

  const addr = submitted?.address ?? lodge?.address ?? {};

  return (
    <form
      action={formAction}
      encType="multipart/form-data"
      className="space-y-8 max-w-2xl mx-auto"
    >
      {isEdit && <input type="hidden" name="id" value={lodge.id} />}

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

        {!isEdit && (
          <Field label="Número / ID" required>
            <input
              name="id"
              type="text"
              required
              placeholder="Ex: 123"
              defaultValue={val("id")}
              className={cls("id")}
            />
          </Field>
        )}

        <Field label="Nome da loja" required>
          <input
            name="name"
            type="text"
            required
            defaultValue={val("name")}
            className={cls("name")}
          />
        </Field>

        <Field label="Logo">
          {lodge?.logo_url && !logoFileName && (
            <div className="flex items-center gap-3 mb-2">
              <img
                src={img(lodge.logo_url)}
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
              accept="image/png,.png"
              onChange={(e) => setLogoFileName(e.target.files?.[0]?.name ?? "")}
              className="sr-only"
            />
          </label>
          <p className="text-xs text-gray-400 mt-1">
            Apenas PNG. O arquivo será renomeado automaticamente com base no
            nome da loja.
          </p>
        </Field>

        <div className="grid grid-cols-2 gap-4">
          <Field label="Rito" required>
            <select
              name="rite"
              defaultValue={val("rite")}
              required
              className={cls("rite")}
            >
              <option value="">Selecione...</option>
              {RITES.map((r) => (
                <option key={r} value={r}>
                  {r}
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
              <option value="active">Ativa</option>
              <option value="inactive">Inativa</option>
              <option value="suspended">Suspensa</option>
            </select>
          </Field>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Field label="CNPJ" required>
            <input
              name="cnpj"
              type="text"
              required
              defaultValue={val("cnpj")}
              placeholder="00.000.000/0000-00"
              className={cls("cnpj")}
            />
          </Field>
          <Field label="Data de fundação">
            <input
              name="founding_date"
              type="date"
              defaultValue={
                val("founding_date")
                  ? String(val("founding_date")).slice(0, 10)
                  : ""
              }
              className={INPUT}
            />
          </Field>
        </div>
      </section>

      {/* Contato */}
      <section className="bg-gray-50 rounded-2xl border border-gray-200 p-6 space-y-5">
        <h3 className="font-serif font-bold text-primary text-base">Contato</h3>
        <div className="grid grid-cols-2 gap-4">
          <Field label="E-mail">
            <input
              name="email"
              type="email"
              defaultValue={val("email")}
              placeholder="loja@exemplo.com"
              className={INPUT}
            />
          </Field>
          <Field label="Telefone">
            <input
              name="phone"
              type="tel"
              defaultValue={val("phone")}
              placeholder="(86) 99999-9999"
              className={INPUT}
            />
          </Field>
        </div>
      </section>

      {/* Localização */}
      <section className="bg-gray-50 rounded-2xl border border-gray-200 p-6 space-y-5">
        <h3 className="font-serif font-bold text-primary text-base">
          Localização
        </h3>

        <div className="grid grid-cols-3 gap-4">
          <Field label="Estado">
            <select
              name="state"
              defaultValue={val("state")}
              className={INPUT}
            >
              <option value="">Selecione...</option>
              {STATES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </Field>
          <Field label="Cidade">
            <input
              name="city"
              type="text"
              defaultValue={val("city")}
              className={INPUT}
            />
          </Field>
          <Field label="Região">
            <select
              name="region"
              defaultValue={val("region")}
              className={INPUT}
            >
              <option value="">Selecione...</option>
              {REGIONS.map((r) => (
                <option key={r.value} value={r.value}>{r.label}</option>
              ))}
            </select>
          </Field>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Field label="CEP">
            <input
              name="zip_code"
              type="text"
              defaultValue={addr.zip_code ?? ""}
              placeholder="00000-000"
              className={INPUT}
            />
          </Field>
          <Field label="Bairro">
            <input
              name="neighborhood"
              type="text"
              defaultValue={addr.neighborhood ?? ""}
              className={INPUT}
            />
          </Field>
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div className="col-span-2">
            <Field label="Logradouro">
              <input
                name="street_name"
                type="text"
                defaultValue={addr.street_name ?? ""}
                className={INPUT}
              />
            </Field>
          </div>
          <Field label="Número">
            <input
              name="street_number"
              type="text"
              defaultValue={addr.street_number ?? ""}
              className={INPUT}
            />
          </Field>
        </div>
      </section>

      {/* Reuniões */}
      <section className="bg-gray-50 rounded-2xl border border-gray-200 p-6 space-y-5">
        <h3 className="font-serif font-bold text-primary text-base">
          Reuniões
        </h3>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Dia da semana">
            <select
              name="meeting_day"
              defaultValue={val("meeting_day")}
              className={INPUT}
            >
              <option value="">Selecione...</option>
              {DAYS.map((d) => (
                <option key={d.value} value={d.value}>{d.label}</option>
              ))}
            </select>
          </Field>
          <Field label="Frequência">
            <select
              name="meeting_frequency"
              defaultValue={val("meeting_frequency")}
              className={INPUT}
            >
              <option value="">Selecione...</option>
              {FREQUENCIES.map((f) => (
                <option key={f.value} value={f.value}>{f.label}</option>
              ))}
            </select>
          </Field>
        </div>
      </section>

      {/* Sobre */}
      <section className="bg-gray-50 rounded-2xl border border-gray-200 p-6 space-y-5">
        <h3 className="font-serif font-bold text-primary text-base">Sobre</h3>
        <Field label="Descrição">
          <textarea
            name="about"
            rows={5}
            defaultValue={val("about")}
            placeholder="Breve descrição da loja..."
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
          {isEdit ? "Salvar alterações" : "Cadastrar loja"}
        </button>
      </div>
    </form>
  );
}
