"use server";

import { getServerSession } from "next-auth";
import { revalidatePath } from "next/cache";
import { authOptions } from "@/lib/auth";
import { noticesRepository } from "infra/repository";
import { sanitizeContent } from "@/lib/sanitizeHtml";

function parseFormData(formData) {
  return {
    title: formData.get("title")?.toString().trim() || null,
    body: formData.get("body")?.toString().trim() || null,
    starts_at: formData.get("starts_at")?.toString() || null,
    ends_at: formData.get("ends_at")?.toString() || null,
    is_active: formData.get("is_active") === "on",
  };
}

function validate(data) {
  if (!data.title) return "Título é obrigatório.";
  if (!data.body) return "Corpo do aviso é obrigatório.";
  if (!data.starts_at) return "Data de início é obrigatória.";
  if (!data.ends_at) return "Data de expiração é obrigatória.";
  if (data.ends_at < data.starts_at)
    return "A data de expiração não pode ser anterior à data de início.";
  return null;
}

export async function createNoticeAction(_prevState, formData) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.gobPosition) return { error: "Sem permissão." };

  const data = parseFormData(formData);
  const validationError = validate(data);
  if (validationError) return { error: validationError };

  data.body = sanitizeContent(data.body);

  try {
    await noticesRepository.create(data);
  } catch {
    return { error: "Erro ao criar aviso." };
  }
  revalidatePath("/portal/avisos");
  revalidatePath("/");
  return { success: true };
}

export async function updateNoticeAction(_prevState, formData) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.gobPosition) return { error: "Sem permissão." };

  const id = formData.get("id")?.toString();
  if (!id) return { error: "ID inválido." };

  const data = parseFormData(formData);
  const validationError = validate(data);
  if (validationError) return { error: validationError };

  data.body = sanitizeContent(data.body);

  try {
    await noticesRepository.update(id, data);
  } catch {
    return { error: "Erro ao atualizar aviso." };
  }
  revalidatePath("/portal/avisos");
  revalidatePath("/");
  return { success: true };
}

export async function deleteNoticeAction(id) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.gobPosition) return { error: "Sem permissão." };

  try {
    await noticesRepository.deleteNotice(id);
  } catch {
    return { error: "Erro ao excluir aviso." };
  }
  revalidatePath("/portal/avisos");
  revalidatePath("/");
  return { success: true };
}
