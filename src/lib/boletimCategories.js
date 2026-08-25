export const BOLETIM_CATEGORIES = [
  { name: "GOB-PI", slug: "gobpi" },
  { name: "Tribunal Eleitoral", slug: "tribunal-eleitoral" },
];

export function getBoletimCategoryBySlug(slug) {
  return BOLETIM_CATEGORIES.find((c) => c.slug === slug) ?? null;
}
