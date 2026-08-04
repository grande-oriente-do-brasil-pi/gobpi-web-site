"use server";

import { getServerSession } from "next-auth";
import { revalidatePath } from "next/cache";
import { authOptions } from "@/lib/auth";
import { semiannualWordsRepository } from "infra/repository";
import { hashPassword } from "@/lib/password";

const SEMESTER_PATTERN = /^\d{4}-[12]$/;

function parseFormData(formData) {
  return {
    semester: formData.get("semester")?.toString().trim() || null,
    word: formData.get("word")?.toString().trim() || null,
  };
}

function validate(data) {
  if (!data.semester) return "Semestre é obrigatório.";
  if (!SEMESTER_PATTERN.test(data.semester))
    return "Semestre deve estar no formato AAAA-1 ou AAAA-2.";
  if (!data.word) return "Palavra é obrigatória.";
  if (data.word.length < 5)
    return "A palavra deve ter pelo menos 5 caracteres.";
  return null;
}

export async function createSemiannualWordAction(_prevState, formData) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.gobPosition) return { error: "Sem permissão." };

  const data = parseFormData(formData);
  const validationError = validate(data);
  if (validationError) return { error: validationError };

  try {
    await semiannualWordsRepository.create({
      word_hash: await hashPassword(data.word),
      semester: data.semester,
      word_prefix: data.word.slice(0, 2),
      word_suffix: data.word.slice(-2),
    });
  } catch {
    return { error: "Erro ao criar palavra semestral." };
  }
  revalidatePath("/portal/palavra-semestral");
  return { success: true };
}

export async function deleteSemiannualWordAction(id) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.gobPosition) return { error: "Sem permissão." };

  try {
    await semiannualWordsRepository.deleteWord(id);
  } catch {
    return { error: "Erro ao excluir palavra semestral." };
  }
  revalidatePath("/portal/palavra-semestral");
  return { success: true };
}
