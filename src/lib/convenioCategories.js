// Ordem == ordem do enum `convenio_category` no banco (infra/migrations/1789073518108_create-convenios-tables.js).
// Adicionar uma categoria nova exige uma migration (`ALTER TYPE convenio_category ADD VALUE ...`) + uma linha aqui.
export const CONVENIO_CATEGORIES = [
  { value: "saude_bem_estar", label: "Saúde & Bem-estar" },
  { value: "educacao", label: "Educação" },
  { value: "hospedagem", label: "Hospedagem" },
  { value: "alimentacao_bebidas", label: "Alimentação & Bebidas" },
  { value: "servicos_automotivos", label: "Serviços Automotivos" },
  { value: "transporte", label: "Transporte" },
  { value: "moda_acessorios", label: "Moda & Acessórios" },
  { value: "moveis_eletrodomesticos", label: "Móveis & Eletrodomésticos" },
  { value: "casa_decoracao", label: "Casa & Decoração" },
  { value: "gas", label: "Gás" },
  { value: "servicos_gerais", label: "Serviços Gerais" },
];

export function categoryLabel(value) {
  return CONVENIO_CATEGORIES.find((c) => c.value === value)?.label ?? value;
}

// Para dropdowns (ordem alfabética é mais fácil de achar do que a ordem do enum).
export const CONVENIO_CATEGORIES_ALPHABETICAL = [...CONVENIO_CATEGORIES].sort(
  (a, b) => a.label.localeCompare(b.label, "pt-BR"),
);
