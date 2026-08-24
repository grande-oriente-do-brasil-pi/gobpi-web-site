import Link from "next/link";
import { Building2, User, Search } from "lucide-react";
import NewsSearch from "@/components/NewsSearch";
import NewsLodgeFilter from "@/components/NewsLodgeFilter";
import { newsRepository } from "infra/repository";

export const metadata = {
  title: "Notícias",
  description:
    "Acompanhe as últimas notícias do Grande Oriente do Brasil - Piauí.",
};

const CATEGORIAS = ["Todas"];

process.env.NEXT_PUBLIC_NEWS_CATEGORIES?.split(",").forEach((cat) => {
  if (!CATEGORIAS.includes(cat)) CATEGORIAS.push(cat);
});

const PER_PAGE = 9;

export default async function NoticiasPage({ searchParams }) {
  const params = await searchParams;
  const query = params?.q?.toString() ?? "";
  const categoria = params?.categoria?.toString() ?? "";
  const lodgeId = params?.lodge?.toString() ?? "";
  const pagina = Math.max(1, parseInt(params?.pagina ?? "1", 10));
  const offset = (pagina - 1) * PER_PAGE;

  let noticias = [];
  let total = 0;
  let lodgesComNoticias = [];

  try {
    if (query) {
      noticias = await newsRepository.search(query, {
        limit: PER_PAGE,
        offset,
      });
    } else {
      [noticias, total, lodgesComNoticias] = await Promise.all([
        newsRepository.getPublished({
          limit: PER_PAGE,
          offset,
          categoria: categoria || null,
          lodgeId: lodgeId || null,
        }),
        newsRepository.countPublished({
          categoria: categoria || null,
          lodgeId: lodgeId || null,
        }),
        newsRepository.getLodgesWithNews(),
      ]);
    }
  } catch {
    /* DB indisponível */
  }

  const totalPaginas = Math.ceil(total / PER_PAGE);

  function buildUrl(overrides = {}) {
    const p = new URLSearchParams();
    if (query) p.set("q", query);
    if (categoria) p.set("categoria", categoria);
    if (lodgeId) p.set("lodge", lodgeId);
    if (pagina > 1) p.set("pagina", String(pagina));
    Object.entries(overrides).forEach(([k, v]) => {
      if (v) p.set(k, v);
      else p.delete(k);
    });
    const s = p.toString();
    return `/noticias${s ? `?${s}` : ""}`;
  }

  return (
    <>
      <div className="bg-gradient-to-br from-primary to-primary-dark py-20 text-center relative overflow-hidden">
        <div className="absolute inset-0 opacity-5">
          <div
            className="w-full h-full"
            style={{
              backgroundImage: `repeating-linear-gradient(45deg, transparent, transparent 40px, rgba(197,151,58,0.5) 40px, rgba(197,151,58,0.5) 41px)`,
            }}
          />
        </div>
        <div className="relative max-w-3xl mx-auto px-4">
          <p className="text-gold text-sm font-semibold uppercase tracking-[0.2em] mb-3">
            Fique Informado
          </p>
          <h1 className="text-white font-serif text-5xl font-bold mb-4">
            Notícias
          </h1>
          <p className="text-gray-300 text-lg">
            Acompanhe as últimas notícias da Maçonaria Piauiense.
          </p>
        </div>
      </div>

      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <NewsSearch initialQuery={query} />

          {!query && (
            <div className="flex flex-wrap items-center gap-2 justify-center mb-10">
              {CATEGORIAS.map((cat) => {
                const ativo = cat === "Todas" ? !categoria : categoria === cat;
                return (
                  <Link
                    key={cat}
                    href={buildUrl({
                      categoria: cat === "Todas" ? "" : cat,
                      pagina: "",
                    })}
                    className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${ativo ? "bg-primary text-white" : "bg-gray-100 text-gray-600 hover:bg-gold/10 hover:text-gold"}`}
                  >
                    {cat}
                  </Link>
                );
              })}
              {lodgesComNoticias.length > 0 && (
                <NewsLodgeFilter
                  lodges={lodgesComNoticias}
                  selectedLodgeId={lodgeId || null}
                />
              )}
            </div>
          )}

          {query && (
            <p className="text-sm text-gray-500 text-center mb-8">
              Resultados para <strong>&quot;{query}&quot;</strong> -{" "}
              <Link href="/noticias" className="text-gold hover:underline">
                limpar busca
              </Link>
            </p>
          )}

          {noticias.length === 0 ? (
            <div className="text-center py-20 text-gray-400">
              <Search size={40} className="mx-auto mb-3 opacity-30" />
              <p>Nenhuma notícia encontrada.</p>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {noticias.map((n) => (
                <Link
                  key={n.id}
                  href={`/noticias/${n.id}`}
                  prefetch={false}
                  className="group bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-md hover:border-gold transition-all overflow-hidden flex flex-col"
                >
                  <div className="h-44 bg-primary/5 overflow-hidden flex-shrink-0">
                    {n.cover_url ? (
                      <img
                        src={n.cover_url}
                        alt={n.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <span className="text-gold/30 font-serif font-bold text-5xl">
                          G
                        </span>
                      </div>
                    )}
                  </div>
                  <div className="p-5 flex flex-col flex-1">
                    {n.category && (
                      <span className="text-xs font-semibold text-gold uppercase tracking-wider mb-2">
                        {n.category}
                      </span>
                    )}
                    <h2 className="font-serif font-bold text-primary text-base leading-snug mb-2 group-hover:text-gold transition-colors line-clamp-2">
                      {n.title}
                    </h2>
                    {n.summary && (
                      <p className="text-gray-500 text-sm leading-relaxed mb-4 line-clamp-3">
                        {n.summary}
                      </p>
                    )}
                    <div className="mt-auto space-y-1 pt-3 border-t border-gray-100">
                      <p className="flex items-center gap-1.5 text-xs text-gray-400">
                        <Building2
                          size={11}
                          className="text-gold flex-shrink-0"
                        />
                        {n.lodge_name ?? "GOB-PI"}
                      </p>
                      {n.author_name && (
                        <p className="flex items-center gap-1.5 text-xs text-gray-400">
                          <User size={11} className="text-gold flex-shrink-0" />
                          {n.author_name}
                        </p>
                      )}
                      {n.published_at && (
                        <p className="text-xs text-gray-300">
                          {new Date(n.published_at).toLocaleDateString(
                            "pt-BR",
                            { day: "2-digit", month: "long", year: "numeric" },
                          )}
                        </p>
                      )}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}

          {!query && totalPaginas > 1 && (
            <div className="flex justify-center gap-2 mt-12">
              {pagina > 1 && (
                <Link
                  href={buildUrl({ pagina: String(pagina - 1) })}
                  className="px-4 py-2 rounded-lg border border-gray-200 text-sm text-gray-600 hover:border-gold transition-colors"
                >
                  Anterior
                </Link>
              )}
              {Array.from({ length: totalPaginas }, (_, i) => i + 1).map(
                (p) => (
                  <Link
                    key={p}
                    href={buildUrl({ pagina: p === 1 ? "" : String(p) })}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${p === pagina ? "bg-primary text-white" : "border border-gray-200 text-gray-600 hover:border-gold"}`}
                  >
                    {p}
                  </Link>
                ),
              )}
              {pagina < totalPaginas && (
                <Link
                  href={buildUrl({ pagina: String(pagina + 1) })}
                  className="px-4 py-2 rounded-lg border border-gray-200 text-sm text-gray-600 hover:border-gold transition-colors"
                >
                  Próxima
                </Link>
              )}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
