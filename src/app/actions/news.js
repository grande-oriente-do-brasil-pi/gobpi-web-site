"use server";

import { getServerSession } from "next-auth";
import { randomUUID } from "node:crypto";
import sanitizeHtml from "sanitize-html";
import { authOptions } from "@/lib/auth";
import { newsRepository } from "infra/repository";
import {
  NEWS_PHOTO_TYPES,
  NEWS_PHOTO_MAX_BYTES,
  newsPhotoFolder,
  newsPhotoPublicUrl,
  presignNewsPhotoUploads,
  verifyNewsPhoto,
} from "@/lib/r2Upload";
import { slugify } from "@/lib/slugify";

const MAX_CONTENT_LENGTH = 18000;
const MAX_PHOTOS = 20;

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

  try {
    await newsRepository.update(id, {
      title,
      summary,
      content,
      category,
      keywords,
    });
  } catch (err) {
    console.error(err);
    return { error: "Erro ao atualizar a notícia. Tente novamente.", values };
  }

  return { success: true };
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
  return { success: true };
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
