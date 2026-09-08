"use server";

import { getServerSession } from "next-auth";
import { randomUUID } from "node:crypto";
import sanitizeHtml from "sanitize-html";
import { authOptions } from "@/lib/auth";
import { newsRepository } from "infra/repository";
import { uploadNewsImages } from "@/lib/r2Upload";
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
  const coverName = formData.get("cover_name")?.toString() || null;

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

  const id = randomUUID();
  const slug = `${slugify(title, { maxLength: 80 })}-${Date.now().toString(36)}`;
  const published_at = new Date().toISOString();

  let cover_url = null;
  const photoFiles = formData
    .getAll("photos")
    .filter((f) => f instanceof File && f.size > 0);
  if (photoFiles.length > MAX_PHOTOS)
    return {
      error: `Envie no máximo ${MAX_PHOTOS} fotos por notícia.`,
      field: "photos",
      values,
    };
  if (photoFiles.length > 0) {
    try {
      const effectiveCover = coverName ?? photoFiles[0].name;
      const { coverUrl } = await uploadNewsImages(
        id,
        photoFiles,
        effectiveCover,
        lodge_id,
      );
      cover_url = coverUrl;
    } catch (err) {
      console.error("Erro no upload das fotos:", err);
      return { error: "Falha ao enviar as fotos. Tente novamente.", values };
    }
  }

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
