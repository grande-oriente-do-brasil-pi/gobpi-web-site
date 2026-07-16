"use client";

import { useActionState, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Upload,
  FileText,
} from "lucide-react";
import { uploadBoletimAction } from "@/app/actions/boletins";
import { INPUT, Field } from "./member-fields";

const currentYear = new Date().getFullYear();

export default function BoletinUpload() {
  const [state, formAction, isPending] = useActionState(
    uploadBoletimAction,
    null,
  );
  const [number, setNumber] = useState("");
  const [year, setYear] = useState(String(currentYear));
  const [fileName, setFileName] = useState("");

  const preview =
    number && year ? `BOL ${year}-${number.padStart(2, "0")}.pdf` : null;

  return (
    <div>
      <h2 className="font-serif font-bold text-primary text-xl mb-6">
        Upload de Boletim
      </h2>

      {state?.success ? (
        <div className="bg-green-50 border border-green-200 rounded-xl px-6 py-5 flex items-start gap-3">
          <CheckCircle2
            size={18}
            className="text-green-600 flex-shrink-0 mt-0.5"
          />
          <div>
            <p className="text-green-700 font-semibold text-sm">
              Boletim enviado com sucesso!
            </p>
            <p className="text-green-600 text-sm mt-0.5 font-mono">
              {state.key}
            </p>
          </div>
        </div>
      ) : (
        <form action={formAction} className="space-y-5 max-w-md">
          {state?.error && (
            <div className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-red-600 text-sm">
              <AlertCircle size={15} className="flex-shrink-0" /> {state.error}
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <Field label="Nº do Boletim" required>
              <input
                name="number"
                type="number"
                min="1"
                max="99"
                required
                placeholder="Ex: 3"
                value={number}
                onChange={(e) => setNumber(e.target.value)}
                className={INPUT}
              />
            </Field>
            <Field label="Ano" required>
              <input
                name="year"
                type="number"
                min="2000"
                max="2100"
                required
                value={year}
                onChange={(e) => setYear(e.target.value)}
                className={INPUT}
              />
            </Field>
          </div>

          <Field label="Arquivo PDF" required>
            <label className="flex flex-col items-center justify-center w-full border-2 border-dashed border-gray-200 rounded-xl px-4 py-8 cursor-pointer hover:border-gold hover:bg-gold/5 transition-colors group">
              <input
                name="file"
                type="file"
                accept="application/pdf"
                required
                className="sr-only"
                onChange={(e) => setFileName(e.target.files?.[0]?.name ?? "")}
              />
              {fileName ? (
                <>
                  <FileText size={24} className="text-gold mb-2" />
                  <span className="text-sm font-medium text-primary">
                    {fileName}
                  </span>
                  <span className="text-xs text-gray-400 mt-1">
                    Clique para trocar
                  </span>
                </>
              ) : (
                <>
                  <Upload
                    size={24}
                    className="text-gray-300 group-hover:text-gold mb-2 transition-colors"
                  />
                  <span className="text-sm text-gray-400 group-hover:text-gold transition-colors">
                    Selecionar PDF
                  </span>
                </>
              )}
            </label>
          </Field>

          {preview && (
            <div className="bg-gray-50 rounded-lg px-4 py-3 border border-gray-200">
              <p className="text-xs text-gray-400 mb-0.5">
                Nome do arquivo no servidor
              </p>
              <p className="text-sm font-mono text-primary">{preview}</p>
            </div>
          )}

          <button
            type="submit"
            disabled={isPending}
            className="flex items-center gap-2 px-6 py-2.5 bg-primary text-white rounded-xl text-sm font-semibold hover:bg-primary-dark disabled:opacity-60 transition-colors"
          >
            {isPending ? (
              <Loader2 size={15} className="animate-spin" />
            ) : (
              <Upload size={15} />
            )}
            Enviar boletim
          </button>
        </form>
      )}
    </div>
  );
}
