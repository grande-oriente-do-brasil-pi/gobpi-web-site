"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { randomUUID } from "node:crypto";
import { newsRepository } from "infra/repository";
import { uploadNewsImages } from "@/lib/r2Upload";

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

function escapeHtml(str) {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function textToHtml(text) {
  return text
    .split("\n")
    .filter((line) => line.trim())
    .map((line) => `<p>${escapeHtml(line.trim())}</p>`)
    .join("\n");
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
  const category = formData.get("category")?.toString() || null;
  const keywordsRaw = formData.get("keywords")?.toString().trim();
  const lodge_id = formData.get("lodge_id")?.toString() || null;
  const coverName = formData.get("cover_name")?.toString() || null;

  if (!title) return { error: "O título é obrigatório." };
  if (!isValidLodgeForSession(lodge_id, session)) return { error: "Entidade inválida." };

  const content = rawContent ? textToHtml(rawContent) : null;
  const keywords = keywordsRaw
    ? keywordsRaw.split(",").map((k) => k.trim()).filter(Boolean)
    : [];

  const id = randomUUID();
  const slug = `${slugify(title)}-${Date.now().toString(36)}`;
  const published_at = new Date().toISOString();

  // Upload das fotos para o R2
  let cover_url = null;
  const photoFiles = formData
    .getAll("photos")
    .filter((f) => f instanceof File && f.size > 0);

  if (photoFiles.length > 0) {
    try {
      const effectiveCover = coverName ?? photoFiles[0].name;
      const { coverUrl } = await uploadNewsImages(id, photoFiles, effectiveCover);
      cover_url = coverUrl;
    } catch (err) {
      console.error("Erro no upload das fotos:", err);
      return { error: "Falha ao enviar as fotos. Tente novamente." };
    }
  }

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
