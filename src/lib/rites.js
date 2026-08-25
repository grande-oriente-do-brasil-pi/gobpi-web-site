import { RITES } from "./schemas/lodges";
import { slugify } from "./slugify";

// "Geral" cobre documentos que não são específicos de um rito (ex.: hino),
// por isso não entra em RITES — aquele array é usado pelo cadastro de lojas,
// que precisa de um rito de verdade.
export const RITE_OPTIONS = ["Geral", ...RITES].map((name) => ({
  name,
  slug: slugify(name),
}));

export function getRiteBySlug(slug) {
  return RITE_OPTIONS.find((rite) => rite.slug === slug) ?? null;
}
