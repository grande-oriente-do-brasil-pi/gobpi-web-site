"use client";

import { useState } from "react";
import { INPUT, Field } from "./member-fields";

const currentYear = new Date().getFullYear();

export default function BoletimFields() {
  const [number, setNumber] = useState("");
  const [year, setYear] = useState(String(currentYear));
  const [extra, setExtra] = useState(false);

  const preview =
    number && year
      ? `BOL ${year}-${number.padStart(2, "0")}${extra ? "-extra" : ""}.pdf`
      : null;

  return (
    <>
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

      <label className="flex items-center gap-2 text-sm text-gray-600">
        <input
          name="extra"
          type="checkbox"
          checked={extra}
          onChange={(e) => setExtra(e.target.checked)}
          className="rounded border-gray-300 text-gold focus:ring-gold/30"
        />
        Edição extra
      </label>

      {preview && (
        <div className="bg-gray-50 rounded-lg px-4 py-3 border border-gray-200">
          <p className="text-xs text-gray-400 mb-0.5">Nome do arquivo no servidor</p>
          <p className="text-sm font-mono text-primary">{preview}</p>
        </div>
      )}
    </>
  );
}
