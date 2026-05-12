"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { randomUUID } from "node:crypto";
import { newsRepository } from "../../../infra/repository";

function slugify(str) {
  return str
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .slice(0, 80);
}

function stripDangerousHtml(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/\s+on\w+="[^"]*"/gi, "")
    .replace(/\s+on\w+='[^']*'/gi, "")
    .replace(/javascript:/gi, "");
}

function hasPublishPermission(session) {
  if (session.gob_position) return true;
  return Array.isArray(session.lodges) && session.lodges.some((l) => l.position);
}

function isValidLodgeForSession(lodge_id, session) {
  if (!lodge_id) return !!session.gob_position;
  return Array.isArray(session.lodges) && session.lodges.some((l) => l.id === lodge_id);
}

export async function createNewsAction(_prevState, formData) {
  const cookieStore = await cookies();
  const raw = cookieStore.get("member_session")?.value;
  if (!raw) return { error: "Sessão expirada. Faça login novamente." };

  let session;
  try {
    session = JSON.parse(raw);
  } catch {
    return { error: "Sessão inválida." };
  }

  if (!session?.cim) return { error: "Sessão inválida." };
  if (!hasPublishPermission(session)) return { error: "Sem permissão para publicar notícias." };

  const title = formData.get("title")?.toString().trim();
  const summary = formData.get("summary")?.toString().trim() || null;
  const rawContent = formData.get("content")?.toString().trim() || null;
  const cover_url = formData.get("cover_url")?.toString().trim() || null;
  const category = formData.get("category")?.toString() || null;
  const keywordsRaw = formData.get("keywords")?.toString().trim();
  const lodge_id = formData.get("lodge_id")?.toString() || null;

  if (!title) return { error: "O título é obrigatório." };
  if (!isValidLodgeForSession(lodge_id, session)) return { error: "Entidade inválida." };

  const content = rawContent ? stripDangerousHtml(rawContent) : null;
  const keywords = keywordsRaw
    ? keywordsRaw.split(",").map((k) => k.trim()).filter(Boolean)
    : [];

  const slug = `${slugify(title)}-${Date.now().toString(36)}`;
  const id = randomUUID();
  const published_at = new Date().toISOString();

  try {
    await newsRepository.insert({
      id,
      title,
      slug,
      summary,
      content,
      cover_url,
      category,
      keywords,
      status: "published",
      lodge_id,
      author_id: session.cim,
      published_at,
    });
  } catch (err) {
    console.error(err);
    return { error: "Erro ao salvar a notícia. Tente novamente." };
  }

  redirect(`/noticias/${slug}`);
}
