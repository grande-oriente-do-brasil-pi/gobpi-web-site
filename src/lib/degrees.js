import { DEGREES } from "@/components/portal/member-fields";
import { slugify } from "./slugify";

// A ordem de DEGREES é hierárquica: quem está num grau enxerga os anteriores.
export const DEGREE_OPTIONS = DEGREES.map((name, rank) => ({
  name,
  slug: slugify(name),
  rank,
}));

export function getDegreeBySlug(slug) {
  return DEGREE_OPTIONS.find((degree) => degree.slug === slug) ?? null;
}

export function getDegreeRank(name) {
  return DEGREE_OPTIONS.find((degree) => degree.name === name)?.rank ?? -1;
}
