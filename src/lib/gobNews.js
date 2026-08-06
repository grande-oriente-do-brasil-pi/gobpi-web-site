const GOB_FEED_URL = "https://www.gob.org.br/feed";

function parseRssItem(itemXml) {
  const get = (tag) => {
    const match = itemXml.match(new RegExp(`<${tag}[^>]*><!\\[CDATA\\[([\\s\\S]*?)\\]\\]><\\/${tag}>|<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`));
    return match ? (match[1] ?? match[2] ?? "").trim() : "";
  };

  const pubDateRaw = get("pubDate");
  const date = pubDateRaw
    ? new Date(pubDateRaw).toLocaleDateString("pt-BR", { day: "2-digit", month: "short", year: "numeric" })
    : "";

  return {
    title: get("title"),
    link: get("link") || itemXml.match(/<link>([^<]+)<\/link>/)?.[1]?.trim() || "",
    date,
  };
}

export async function getGobNews({ limit = 5 } = {}) {
  try {
    const res = await fetch(GOB_FEED_URL, {
      next: { revalidate: 300 }, // cache por 5 minutos
    });
    if (!res.ok) return [];

    const xml = await res.text();
    const items = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)];

    return items.slice(0, limit).map((m) => parseRssItem(m[1]));
  } catch {
    return [];
  }
}
