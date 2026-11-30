"use server";

import { getServerSession } from "next-auth";
import { randomUUID } from "node:crypto";
import sanitizeHtml from "sanitize-html";
import { authOptions } from "@/lib/auth";
import { isCommunicationSecretary } from "@/lib/authz";
import { listNewsPhotos } from "@/lib/newsPhotos";
import { publishNewsToInstagram } from "@/lib/instagram";
import {
  generateNewsDraft,
  isNewsGeneratorConfigured,
  NewsGenerationError,
} from "@/lib/newsGenerator";
import { newsRepository, lodgesRepository } from "infra/repository";
import {
  NEWS_PHOTO_TYPES,
  NEWS_PHOTO_MAX_BYTES,
  newsPhotoFolder,
  newsPhotoPublicUrl,
  presignNewsPhotoUploads,
  verifyNewsPhoto,
  presignGenerationThumbnails,
  getNewsObject,
  GENERATION_THUMB_PREFIX,
  GENERATION_THUMB_MAX_BYTES,
} from "@/lib/r2Upload";
import { slugify } from "@/lib/slugify";

const MAX_CONTENT_LENGTH = 18000;
const MAX_PHOTOS = 20;
// Limite de itens de um carrossel na API de publicação do Instagram.
const MAX_INSTAGRAM_PHOTOS = 10;
// Legenda do Instagram: 2.200 no total, com folga para o link da notícia.
const MAX_INSTAGRAM_CAPTION = 2000;

const SANITIZE_OPTIONS = {
  allowedTags: [
    "p",
    "strong",
    "em",
    "u",
    "s",
    "h2",
    "h3",
    "ul",
    "ol",
    "li",
    "blockquote",
    "hr",
    "br",
    "a",
  ],
  allowedAttributes: {
    a: ["href"],
  },
  allowedSchemes: ["http", "https", "mailto"],
  transformTags: {
    a: sanitizeHtml.simpleTransform("a", {
      target: "_blank",
      rel: "noopener noreferrer",
    }),
  },
};

function hasPublishPermission(user) {
  if (user.gobPosition) return true;
  return Array.isArray(user.lodges) && user.lodges.some((l) => l.position);
}

function isValidLodge(lodge_id, user) {
  if (!lodge_id) return !!user.gobPosition;
  if (user.gobPosition) return true;
  return (
    Array.isArray(user.lodges) &&
    user.lodges.some((l) => l.id.toString() === lodge_id)
  );
}

// Lê a marcação do Instagram enviada pelo formulário. As chaves vêm na ordem
// do carrossel e precisam ser fotos desta notícia (allowedKeys).
function parseInstagramSelection(formData, allowedKeys) {
  const publish = formData.get("instagram_publish") === "on";
  if (!publish)
    return {
      instagram_publish: false,
      instagram_photo_keys: [],
      instagram_caption: null,
    };

  const caption = formData.get("instagram_caption")?.toString().trim() || null;
  if (caption && caption.length > MAX_INSTAGRAM_CAPTION)
    return {
      error: `A legenda do Instagram deve ter no máximo ${MAX_INSTAGRAM_CAPTION.toLocaleString("pt-BR")} caracteres.`,
    };

  let keys;
  try {
    keys = JSON.parse(formData.get("instagram_photo_keys")?.toString() || "[]");
  } catch {
    keys = null;
  }
  if (!Array.isArray(keys) || keys.some((k) => typeof k !== "string"))
    return { error: "Seleção de fotos do Instagram inválida." };
  if (keys.length === 0)
    return { error: "Selecione ao menos uma foto para o Instagram." };
  if (keys.length > MAX_INSTAGRAM_PHOTOS)
    return {
      error: `O Instagram aceita no máximo ${MAX_INSTAGRAM_PHOTOS} fotos por publicação.`,
    };
  const allowed = new Set(allowedKeys);
  if (new Set(keys).size !== keys.length || keys.some((k) => !allowed.has(k)))
    return { error: "Seleção de fotos do Instagram inválida." };

  return {
    instagram_publish: true,
    instagram_photo_keys: keys,
    instagram_caption: caption,
  };
}

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// 1ª etapa da criação com fotos: valida permissão e metadados das fotos e
// devolve um id para a notícia + URLs pré-assinadas para o navegador enviar
// cada foto direto ao R2.
export async function requestNewsPhotoUploadsAction({
  lodge_id = null,
  files = [],
  coverIndex = 0,
} = {}) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.cim)
    return { error: "Sessão expirada. Faça login novamente." };

  const { user } = session;
  if (!hasPublishPermission(user))
    return { error: "Sem permissão para publicar notícias." };

  const lodgeId = lodge_id ? String(lodge_id) : null;
  if (!isValidLodge(lodgeId, user))
    return { error: "Entidade inválida.", field: "lodge_id" };

  if (!Array.isArray(files) || files.length === 0)
    return { error: "Nenhuma foto selecionada.", field: "photos" };
  if (files.length > MAX_PHOTOS)
    return {
      error: `Envie no máximo ${MAX_PHOTOS} fotos por notícia.`,
      field: "photos",
    };
  for (const f of files) {
    if (!Object.hasOwn(NEWS_PHOTO_TYPES, f?.type))
      return {
        error: "As fotos devem ser JPG, PNG ou WebP.",
        field: "photos",
      };
    if (!(f.size > 0) || f.size > NEWS_PHOTO_MAX_BYTES)
      return {
        error: `Cada foto deve ter no máximo ${NEWS_PHOTO_MAX_BYTES / 1024 / 1024} MB.`,
        field: "photos",
      };
  }

  const cover =
    Number.isInteger(coverIndex) && coverIndex >= 0 && coverIndex < files.length
      ? coverIndex
      : 0;

  const newsId = randomUUID();
  try {
    const uploads = await presignNewsPhotoUploads(newsId, lodgeId, files, cover);
    return { newsId, uploads, coverKey: uploads[cover].key };
  } catch (err) {
    console.error("Erro ao gerar URLs de upload:", err);
    return { error: "Falha ao preparar o envio das fotos. Tente novamente." };
  }
}

export async function createNewsAction(_prevState, formData) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.cim)
    return { error: "Sessão expirada. Faça login novamente." };

  const { user } = session;
  if (!hasPublishPermission(user))
    return { error: "Sem permissão para publicar notícias." };

  const title = formData.get("title")?.toString().trim();
  const summary = formData.get("summary")?.toString().trim() || null;
  const rawContent = formData.get("content")?.toString().trim() || null;
  const category = formData.get("category")?.toString() || null;
  const keywordsRaw = formData.get("keywords")?.toString().trim();
  const lodge_id = formData.get("lodge_id")?.toString() || null;

  const values = {
    title,
    summary,
    content: rawContent,
    category,
    keywords: keywordsRaw,
    lodge_id,
  };

  if (!title)
    return { error: "O título é obrigatório.", field: "title", values };
  if (!isValidLodge(lodge_id, user))
    return { error: "Entidade inválida.", field: "lodge_id", values };
  if (rawContent && rawContent.length > MAX_CONTENT_LENGTH)
    return {
      error: `O conteúdo excede o limite de ${MAX_CONTENT_LENGTH.toLocaleString("pt-BR")} caracteres.`,
      field: "content",
      values,
    };

  const content = rawContent
    ? sanitizeHtml(rawContent, SANITIZE_OPTIONS)
    : null;
  const keywords = keywordsRaw
    ? keywordsRaw
        .split(",")
        .map((k) => k.trim())
        .filter(Boolean)
    : [];

  let id = randomUUID();
  const published_at = new Date().toISOString();

  let cover_url = null;
  const uploadedNewsId = formData.get("news_id")?.toString() || null;
  let photoKeys = [];
  try {
    photoKeys = JSON.parse(formData.get("photo_keys")?.toString() || "[]");
  } catch {
    photoKeys = null;
  }
  const coverKey = formData.get("cover_key")?.toString() || null;

  if (!Array.isArray(photoKeys) || photoKeys.some((k) => typeof k !== "string"))
    return { error: "Fotos inválidas.", field: "photos", values };
  if (photoKeys.length > MAX_PHOTOS)
    return {
      error: `Envie no máximo ${MAX_PHOTOS} fotos por notícia.`,
      field: "photos",
      values,
    };

  if (photoKeys.length > 0) {
    if (!uploadedNewsId || !UUID_RE.test(uploadedNewsId))
      return { error: "Fotos inválidas.", field: "photos", values };

    // As chaves precisam estar na pasta desta notícia/entidade — impede
    // apontar a capa para fotos de outra notícia.
    const prefix = `${newsPhotoFolder(uploadedNewsId, lodge_id)}/`;
    const validKeys =
      photoKeys.every((k) => k.startsWith(prefix) && !k.includes("..")) &&
      (!coverKey || photoKeys.includes(coverKey));
    if (!validKeys)
      return { error: "Fotos inválidas.", field: "photos", values };

    try {
      const checks = await Promise.all(photoKeys.map(verifyNewsPhoto));
      if (checks.some((ok) => !ok))
        return {
          error: "Algumas fotos não terminaram de enviar. Tente novamente.",
          field: "photos",
          values,
        };
    } catch (err) {
      console.error("Erro ao verificar as fotos:", err);
      return { error: "Falha ao verificar as fotos. Tente novamente.", values };
    }

    id = uploadedNewsId;
    cover_url = newsPhotoPublicUrl(coverKey ?? photoKeys[0]);
  }

  // Só o Secretário de Comunicação e Informática marca para o Instagram.
  let instagram = {
    instagram_publish: false,
    instagram_photo_keys: [],
    instagram_caption: null,
  };
  if (isCommunicationSecretary(session)) {
    instagram = parseInstagramSelection(formData, photoKeys);
    if (instagram.error)
      return { error: instagram.error, field: "instagram_publish", values };
  }

  const slug = `${slugify(title, { maxLength: 80 })}-${Date.now().toString(36)}`;

  try {
    await newsRepository.create({
      id,
      title,
      summary,
      content,
      cover_url,
      category,
      keywords,
      status: "draft",
      lodge_id,
      author_id: user.cim,
      published_at,
      ...instagram,
    });
  } catch (err) {
    console.error(err);
    return { error: "Erro ao salvar a notícia. Tente novamente.", values };
  }

  return { success: true };
}

export async function updateNewsAction(_prevState, formData) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.gobPosition)
    return { error: "Sem permissão para editar notícias." };

  const id = formData.get("id")?.toString();
  const title = formData.get("title")?.toString().trim();
  const summary = formData.get("summary")?.toString().trim() || null;
  const rawContent = formData.get("content")?.toString().trim() || null;
  const category = formData.get("category")?.toString() || null;
  const keywordsRaw = formData.get("keywords")?.toString().trim();

  const values = {
    title,
    summary,
    content: rawContent,
    category,
    keywords: keywordsRaw,
  };

  if (!id) return { error: "Notícia inválida." };
  if (!title)
    return { error: "O título é obrigatório.", field: "title", values };
  if (rawContent && rawContent.length > MAX_CONTENT_LENGTH)
    return {
      error: `O conteúdo excede o limite de ${MAX_CONTENT_LENGTH.toLocaleString("pt-BR")} caracteres.`,
      field: "content",
      values,
    };

  const content = rawContent
    ? sanitizeHtml(rawContent, SANITIZE_OPTIONS)
    : null;
  const keywords = keywordsRaw
    ? keywordsRaw
        .split(",")
        .map((k) => k.trim())
        .filter(Boolean)
    : [];

  // Os campos do Instagram só mudam quando quem edita é o Secretário de
  // Comunicação e Informática; para os demais ficam como estão.
  let instagram = {};
  if (isCommunicationSecretary(session)) {
    let allowedKeys = [];
    try {
      const news = await newsRepository.findById(id, "draft");
      if (!news) return { error: "Notícia inválida.", values };
      allowedKeys = (await listNewsPhotos(news.id, news.lodge_id)).map(
        (p) => p.key,
      );
    } catch (err) {
      console.error("Erro ao listar as fotos da notícia:", err);
      return { error: "Falha ao verificar as fotos. Tente novamente.", values };
    }
    instagram = parseInstagramSelection(formData, allowedKeys);
    if (instagram.error)
      return { error: instagram.error, field: "instagram_publish", values };
  }

  try {
    await newsRepository.update(id, {
      title,
      summary,
      content,
      category,
      keywords,
      ...instagram,
    });
  } catch (err) {
    console.error(err);
    return { error: "Erro ao atualizar a notícia. Tente novamente.", values };
  }

  return { success: true };
}

const MAX_CONTEXT_LENGTH = 8000;
const MAX_GENERATION_PHOTOS = 6;
const GENERATION_THUMB_KEY_RE = new RegExp(
  `^${GENERATION_THUMB_PREFIX}/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/[0-5]\\.jpg$`,
  "i",
);

// As miniaturas para o Claude sobem direto do navegador para o R2 (URL
// pré-assinada). Mandá-las em base64 no corpo da server action faz o
// Cloudflare bloquear o POST com um desafio (403).
export async function requestGenerationPhotoUploadsAction({ count = 0 } = {}) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.cim)
    return { error: "Sessão expirada. Faça login novamente." };
  if (!isCommunicationSecretary(session))
    return { error: "Sem permissão para gerar notícias." };

  const n = Math.min(MAX_GENERATION_PHOTOS, Math.max(0, Number(count) || 0));
  if (n === 0) return { uploads: [] };
  try {
    return { uploads: await presignGenerationThumbnails(randomUUID(), n) };
  } catch (err) {
    console.error("Erro ao gerar URLs das miniaturas:", err);
    return { error: "Falha ao preparar o envio das fotos. Tente novamente." };
  }
}

async function loadGenerationPhotos(keys) {
  if (!Array.isArray(keys)) return [];
  const valid = keys
    .slice(0, MAX_GENERATION_PHOTOS)
    .filter((k) => typeof k === "string" && GENERATION_THUMB_KEY_RE.test(k));
  const photos = await Promise.all(
    valid.map(async (key) => {
      try {
        const buf = await getNewsObject(key);
        if (buf.length === 0 || buf.length > GENERATION_THUMB_MAX_BYTES) return null;
        return { mediaType: "image/jpeg", data: buf.toString("base64") };
      } catch (err) {
        console.error("Miniatura indisponível:", key, err?.name);
        return null;
      }
    }),
  );
  return photos.filter(Boolean);
}

// Gera título, resumo, corpo, palavras-chave e legenda com o Claude. Só
// preenche o formulário; nada é salvo aqui. Restrito ao Secretário de
// Comunicação e Informática.
export async function generateNewsDraftAction({
  context = "",
  lodge_id = null,
  category = null,
  photoKeys = [],
} = {}) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.cim)
    return { error: "Sessão expirada. Faça login novamente." };
  if (!isCommunicationSecretary(session))
    return { error: "Sem permissão para gerar notícias." };
  if (!isNewsGeneratorConfigured())
    return {
      error: "Geração com o Claude não configurada: falta ANTHROPIC_API_KEY no servidor.",
    };

  const text = String(context ?? "").trim();
  if (text.length < 20)
    return { error: "Descreva o acontecimento com um pouco mais de detalhe." };
  if (text.length > MAX_CONTEXT_LENGTH)
    return {
      error: `O contexto deve ter no máximo ${MAX_CONTEXT_LENGTH.toLocaleString("pt-BR")} caracteres.`,
    };

  const validPhotos = await loadGenerationPhotos(photoKeys);

  const lodgeId = lodge_id ? String(lodge_id) : null;
  let entity = "GOB-PI";
  if (lodgeId) {
    const lodge = await lodgesRepository.findById(lodgeId).catch(() => null);
    if (!lodge) return { error: "Entidade inválida." };
    entity = lodge.name;
  }

  let draft;
  try {
    draft = await generateNewsDraft({
      context: text,
      entity,
      category: category ? String(category).slice(0, 100) : null,
      photos: validPhotos,
    });
  } catch (err) {
    if (err instanceof NewsGenerationError) return { error: err.message };
    console.error("Erro ao gerar a notícia:", err);
    return { error: "Falha ao gerar a notícia. Tente novamente." };
  }

  const str = (v) => (typeof v === "string" ? v.trim() : "");
  return {
    draft: {
      title: str(draft.titulo).slice(0, 255),
      summary: str(draft.resumo).slice(0, 160),
      content: sanitizeHtml(str(draft.conteudo_html), SANITIZE_OPTIONS).slice(
        0,
        MAX_CONTENT_LENGTH,
      ),
      keywords: (Array.isArray(draft.palavras_chave) ? draft.palavras_chave : [])
        .map(str)
        .filter(Boolean)
        .slice(0, 10),
      instagramCaption: str(draft.legenda_instagram).slice(0, MAX_INSTAGRAM_CAPTION),
      alerts: (Array.isArray(draft.alertas) ? draft.alertas : [])
        .map(str)
        .filter(Boolean),
    },
  };
}

export async function registerNewsViewAction(id) {
  if (!id) return;
  try {
    await newsRepository.incrementViews(id);
  } catch (err) {
    console.error("Erro ao registrar view da notícia:", err);
  }
}

export async function publishNewsAction(id) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.gobPosition)
    return { error: "Sem permissão para publicar." };

  try {
    await newsRepository.updateStatus(id, "published");
  } catch (err) {
    console.error(err);
    return { error: "Erro ao publicar a notícia." };
  }

  // A notícia já está no site; uma falha no Instagram não desfaz isso, só é
  // registrada e mostrada para quem aprovou.
  const instagram = await publishToInstagramIfMarked(id);
  return { success: true, instagram };
}

async function publishToInstagramIfMarked(id) {
  let news;
  try {
    news = await newsRepository.claimInstagramPublish(id);
  } catch (err) {
    console.error("Instagram: erro ao reservar a notícia:", err);
    return { error: "Não foi possível iniciar a publicação no Instagram." };
  }
  if (!news) return null; // não marcada, já publicada ou em andamento

  try {
    const result = await publishNewsToInstagram(news);
    await newsRepository.finishInstagramPublish(id, result);
    return { success: true, permalink: result.permalink };
  } catch (err) {
    console.error("Instagram: falha ao publicar:", err);
    const message = err?.message || "Erro desconhecido.";
    await newsRepository.failInstagramPublish(id, message).catch(() => {});
    return { error: `Falha ao publicar no Instagram: ${message}` };
  }
}

export async function denyNewsAction(id, reason) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.gobPosition)
    return { error: "Sem permissão para negar publicação." };

  try {
    await newsRepository.updateStatus(id, "denied", reason ?? null);
  } catch (err) {
    console.error(err);
    return { error: "Erro ao negar a notícia." };
  }
  return { success: true };
}
