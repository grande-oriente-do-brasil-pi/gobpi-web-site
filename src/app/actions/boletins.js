"use server";

import { getServerSession } from "next-auth";
import { revalidatePath } from "next/cache";
import { authOptions } from "@/lib/auth";
import { getBoletimCategoryBySlug } from "@/lib/boletimCategories";
import {
  putBoletim,
  deleteBoletim,
  resolveBoletimKey,
  getBoletimDownloadUrl,
} from "@/lib/boletins";

export async function uploadBoletimAction(categoriaSlug, _prevState, formData) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.gobPosition) return { error: "Sem permissão." };

  if (!getBoletimCategoryBySlug(categoriaSlug))
    return { error: "Categoria inválida." };

  const rawNumber = formData.get("number")?.toString().trim();
  const year = formData.get("year")?.toString().trim();
  const isExtra = formData.get("extra") === "on";
  const file = formData.get("file");
  const resolution = formData.get("resolution")?.toString() || null;

  if (
    !rawNumber ||
    !year ||
    !file ||
    typeof file === "string" ||
    file.size === 0
  ) {
    return { error: "Preencha todos os campos." };
  }
  if (file.type !== "application/pdf")
    return { error: "Apenas arquivos PDF são aceitos." };

  const number = rawNumber.padStart(2, "0");
  const fileName = `BOL ${year}-${number}${isExtra ? "-extra" : ""}.pdf`;
  const desiredKey = `${categoriaSlug}/${fileName}`;

  let finalKey;
  try {
    const result = await resolveBoletimKey(desiredKey, resolution);
    if (result.conflict)
      return { conflict: true, existingKey: result.existingKey };
    finalKey = result.key;
  } catch {
    return { error: "Erro ao verificar arquivos existentes." };
  }

  const buffer = Buffer.from(await file.arrayBuffer());

  try {
    await putBoletim(finalKey, buffer);
  } catch {
    return { error: "Erro ao enviar o arquivo para o armazenamento." };
  }

  revalidatePath(`/portal/boletins/${categoriaSlug}`);
  revalidatePath(`/portal/boletins/${categoriaSlug}/gestao`);
  return { success: true, key: finalKey };
}

export async function getBoletimDownloadUrlAction(categoriaSlug, key) {
  const session = await getServerSession(authOptions);
  if (!session) return { error: "Sessão expirada. Faça login novamente." };
  if (!getBoletimCategoryBySlug(categoriaSlug))
    return { error: "Categoria inválida." };
  if (!key || !key.startsWith(`${categoriaSlug}/`))
    return { error: "Documento inválido." };

  try {
    const url = await getBoletimDownloadUrl(key);
    return { url };
  } catch {
    return { error: "Erro ao gerar o link de download." };
  }
}

export async function deleteBoletimAction(categoriaSlug, key) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.gobPosition) return { error: "Sem permissão." };
  if (!key || !key.startsWith(`${categoriaSlug}/`))
    return { error: "Documento inválido." };

  try {
    await deleteBoletim(key);
  } catch {
    return { error: "Erro ao excluir o documento." };
  }

  revalidatePath(`/portal/boletins/${categoriaSlug}`);
  revalidatePath(`/portal/boletins/${categoriaSlug}/gestao`);
  return { success: true };
}
