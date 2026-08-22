import { lodgesRepository, newsRepository } from "infra/repository";

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://www.gobpi.org";

const STATIC_ROUTES = [
  { path: "/", changeFrequency: "weekly", priority: 1 },
  { path: "/sobre", changeFrequency: "monthly", priority: 0.8 },
  { path: "/maconaria", changeFrequency: "monthly", priority: 0.6 },
  { path: "/agenda", changeFrequency: "weekly", priority: 0.6 },
  { path: "/noticias", changeFrequency: "daily", priority: 0.8 },
  { path: "/lojas-jurisdicionadas", changeFrequency: "weekly", priority: 0.7 },
  { path: "/paramaconicas", changeFrequency: "monthly", priority: 0.5 },
  { path: "/paramaconicas/apj", changeFrequency: "yearly", priority: 0.4 },
  {
    path: "/paramaconicas/filhas-de-jo",
    changeFrequency: "yearly",
    priority: 0.4,
  },
  {
    path: "/paramaconicas/fraternidade-feminina",
    changeFrequency: "yearly",
    priority: 0.4,
  },
  {
    path: "/paramaconicas/ordem-demolay",
    changeFrequency: "yearly",
    priority: 0.4,
  },
  { path: "/poderes/poder-executivo", changeFrequency: "monthly", priority: 0.5 },
  { path: "/poderes/poder-legislativo", changeFrequency: "monthly", priority: 0.5 },
  { path: "/poderes/poder-judiciario", changeFrequency: "monthly", priority: 0.5 },
  { path: "/convenios", changeFrequency: "monthly", priority: 0.5 },
  { path: "/contato", changeFrequency: "yearly", priority: 0.5 },
];

export default async function sitemap() {
  const now = new Date();

  const staticEntries = STATIC_ROUTES.map(
    ({ path, changeFrequency, priority }) => ({
      url: `${BASE_URL}${path}`,
      lastModified: now,
      changeFrequency,
      priority,
    }),
  );

  let lodgeEntries = [];
  try {
    const lodges = await lodgesRepository.getAll();
    lodgeEntries = lodges
      .filter((l) => l.status === "active" && l.slug)
      .map((l) => ({
        url: `${BASE_URL}/lojas-jurisdicionadas/${l.slug}`,
        lastModified: now,
        changeFrequency: "weekly",
        priority: 0.6,
      }));
  } catch {
    // Banco indisponível no build: sitemap segue apenas com as rotas estáticas.
  }

  let newsEntries = [];
  try {
    const news = await newsRepository.getPublished({ limit: 1000 });
    newsEntries = news.map((n) => ({
      url: `${BASE_URL}/noticias/${n.id}`,
      lastModified: n.published_at ? new Date(n.published_at) : now,
      changeFrequency: "monthly",
      priority: 0.5,
    }));
  } catch {
    // Banco indisponível no build: sitemap segue apenas com as rotas estáticas.
  }

  return [...staticEntries, ...lodgeEntries, ...newsEntries];
}
