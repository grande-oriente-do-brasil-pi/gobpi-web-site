import sharp from "sharp";
import {
  getNewsObject,
  putNewsObject,
  newsPhotoPublicUrl,
} from "@/lib/r2Upload";

// Publicação no Instagram do GOB-PI pela Graph API (token de System User,
// sem validade). Fluxo: cópias JPEG no R2 → containers → aguarda status
// FINISHED → media_publish.

const GRAPH_VERSION = process.env.INSTAGRAM_GRAPH_VERSION; // ex.: "v24.0"
const GRAPH = `https://graph.facebook.com${GRAPH_VERSION ? `/${GRAPH_VERSION}` : ""}`;

const OUTPUT_WIDTH = 1080;
// Proporções aceitas pelo feed: de 4:5 (retrato) a 1.91:1 (paisagem).
const MIN_RATIO = 4 / 5;
const MAX_RATIO = 1.91;
const CAPTION_MAX = 2200;

const POLL_INTERVAL_MS = 2000;
const POLL_MAX_ATTEMPTS = 30;

export function isInstagramConfigured() {
  return !!(
    process.env.INSTAGRAM_USER_ID && process.env.INSTAGRAM_ACCESS_TOKEN
  );
}

class InstagramError extends Error {}

async function graph(method, path, params = {}) {
  const body = new URLSearchParams({
    ...params,
    access_token: process.env.INSTAGRAM_ACCESS_TOKEN,
  });
  // Token vai no corpo (POST) para não aparecer em logs de URL; GET não tem
  // corpo, então nesse caso segue na query string.
  const url =
    method === "GET" ? `${GRAPH}/${path}?${body}` : `${GRAPH}/${path}`;
  const res = await fetch(url, {
    method,
    ...(method === "GET" ? {} : { body }),
    cache: "no-store",
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || data.error) {
    const e = data.error ?? {};
    throw new InstagramError(
      e.error_user_msg || e.message || `Graph API respondeu ${res.status}`,
    );
  }
  return data;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function waitUntilFinished(containerId) {
  for (let i = 0; i < POLL_MAX_ATTEMPTS; i++) {
    const { status_code } = await graph("GET", containerId, {
      fields: "status_code",
    });
    if (status_code === "FINISHED") return;
    if (status_code === "ERROR" || status_code === "EXPIRED")
      throw new InstagramError(
        `O Instagram recusou uma das imagens (status ${status_code}).`,
      );
    await sleep(POLL_INTERVAL_MS);
  }
  throw new InstagramError("O Instagram demorou demais para processar as imagens.");
}

// Converte as fotos para JPEG com a mesma proporção (o carrossel corta todas
// pela proporção da primeira). A proporção é a da primeira foto, limitada ao
// intervalo aceito pelo feed; as demais são recortadas no ponto de interesse.
async function prepareImages(newsId, keys) {
  const originals = await Promise.all(keys.map(getNewsObject));

  const first = await sharp(originals[0]).rotate().metadata();
  const [w, h] =
    first.orientation >= 5 ? [first.height, first.width] : [first.width, first.height];
  const ratio = Math.min(MAX_RATIO, Math.max(MIN_RATIO, w / h));
  const width = OUTPUT_WIDTH;
  const height = Math.round(OUTPUT_WIDTH / ratio);

  return Promise.all(
    originals.map(async (buf, i) => {
      const jpeg = await sharp(buf)
        .rotate()
        .resize(width, height, {
          fit: "cover",
          position: sharp.strategy.attention,
        })
        .flatten({ background: "#ffffff" })
        .jpeg({ quality: 88, mozjpeg: true })
        .toBuffer();
      // Fora da pasta da notícia para não aparecer na galeria do site.
      const key = `instagram/${newsId}/${String(i + 1).padStart(2, "0")}.jpg`;
      await putNewsObject(key, jpeg, "image/jpeg");
      return newsPhotoPublicUrl(key);
    }),
  );
}

// Usa a legenda editada pelo secretário quando houver; senão monta uma a
// partir do título e do resumo. O link da notícia é sempre acrescentado.
export function buildInstagramCaption(news) {
  const site = (process.env.NEXT_PUBLIC_SITE_URL || "https://gobpi.org.br")
    .replace(/\/$/, "")
    .replace(/^https?:\/\//, "");
  const link = `Leia a notícia completa em ${site}/noticias/${news.id}`;
  const custom = news.instagram_caption?.trim();
  const parts = custom
    ? [custom, link]
    : [news.title, news.summary, link, "#GOBPI #Maçonaria #Piauí"];
  return parts.filter(Boolean).join("\n\n").slice(0, CAPTION_MAX);
}

// Publica a notícia e devolve { mediaId, permalink }.
export async function publishNewsToInstagram(news) {
  if (!isInstagramConfigured())
    throw new InstagramError("Instagram não configurado no servidor.");

  const keys = news.instagram_photo_keys ?? [];
  if (keys.length === 0)
    throw new InstagramError("Nenhuma foto selecionada para o Instagram.");

  const igUser = process.env.INSTAGRAM_USER_ID;
  const caption = buildInstagramCaption(news);
  const imageUrls = await prepareImages(news.id, keys);

  let creationId;
  if (imageUrls.length === 1) {
    const { id } = await graph("POST", `${igUser}/media`, {
      image_url: imageUrls[0],
      caption,
    });
    creationId = id;
  } else {
    const children = await Promise.all(
      imageUrls.map(async (image_url) => {
        const { id } = await graph("POST", `${igUser}/media`, {
          image_url,
          is_carousel_item: "true",
        });
        return id;
      }),
    );
    await Promise.all(children.map(waitUntilFinished));

    const { id } = await graph("POST", `${igUser}/media`, {
      media_type: "CAROUSEL",
      children: children.join(","),
      caption,
    });
    creationId = id;
  }

  await waitUntilFinished(creationId);
  const { id: mediaId } = await graph("POST", `${igUser}/media_publish`, {
    creation_id: creationId,
  });

  let permalink = null;
  try {
    ({ permalink = null } = await graph("GET", mediaId, {
      fields: "permalink",
    }));
  } catch (err) {
    console.error("Instagram: post publicado, mas sem permalink:", err);
  }

  return { mediaId, permalink };
}
