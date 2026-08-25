"use server";

import { getServerSession } from "next-auth";
import { revalidatePath } from "next/cache";
import { authOptions } from "@/lib/auth";
import { getDegreeBySlug, getDegreeRank } from "@/lib/degrees";
import { RITE_OPTIONS } from "@/lib/rites";
import {
  putRitualisticaDocument,
  deleteRitualisticaDocument,
  resolveRitualisticaKey,
  getRitualisticaDownloadUrl,
} from "@/lib/ritualistica";
import { sanitizeFileName } from "@/lib/documentStore";

// Gestão exige gobPosition e é hierárquica como a listagem: quem está num
// grau pode gerir o próprio grau e os anteriores, mas não os posteriores.
function canManageGrau(session, grauSlug) {
  if (!session?.user?.gobPosition) return false;
  const degree = getDegreeBySlug(grauSlug);
  if (!degree) return false;
  return degree.rank <= getDegreeRank(session.user.degree);
}

export async function uploadRitualisticaDocumentAction(
  grauSlug,
  _prevState,
  formData,
) {
  const session = await getServerSession(authOptions);
  if (!canManageGrau(session, grauSlug)) return { error: "Sem permissão." };

  const riteName = formData.get("rite")?.toString().trim();
  const rite = RITE_OPTIONS.find((r) => r.name === riteName);
  if (!rite) return { error: "Selecione um rito válido." };

  const name = formData.get("name")?.toString().trim();
  const file = formData.get("file");
  const resolution = formData.get("resolution")?.toString() || null;

  if (!name) return { error: "Informe o nome do arquivo." };
  if (!file || typeof file === "string" || file.size === 0)
    return { error: "Selecione um arquivo." };
  if (file.type !== "application/pdf")
    return { error: "Apenas arquivos PDF são aceitos." };

  const fileName = sanitizeFileName(name, "pdf");
  if (!fileName) return { error: "Nome de arquivo inválido." };

  const desiredKey = `${grauSlug}/${rite.slug}/${fileName}`;

  let finalKey;
  try {
    const result = await resolveRitualisticaKey(desiredKey, resolution);
    if (result.conflict)
      return { conflict: true, existingKey: result.existingKey };
    finalKey = result.key;
  } catch {
    return { error: "Erro ao verificar arquivos existentes." };
  }

  const buffer = Buffer.from(await file.arrayBuffer());

  try {
    await putRitualisticaDocument(finalKey, buffer);
  } catch {
    return { error: "Erro ao enviar o arquivo para o armazenamento." };
  }

  revalidatePath(`/portal/ritualistica/${grauSlug}`);
  revalidatePath(`/portal/ritualistica/${grauSlug}/gestao`);
  return { success: true, key: finalKey };
}

// Leitura é hierárquica (grau próprio e anteriores), diferente da gestão.
// Refeita aqui no clique, não só uma vez quando a lista carregou.
export async function getRitualisticaDownloadUrlAction(grauSlug, key) {
  const session = await getServerSession(authOptions);
  const degree = getDegreeBySlug(grauSlug);
  if (!session || !degree)
    return { error: "Sessão expirada. Faça login novamente." };
  if (degree.rank > getDegreeRank(session.user.degree))
    return { error: "Sem permissão." };
  if (!key || !key.startsWith(`${grauSlug}/`))
    return { error: "Documento inválido." };

  try {
    const url = await getRitualisticaDownloadUrl(key);
    return { url };
  } catch {
    return { error: "Erro ao gerar o link de download." };
  }
}

export async function deleteRitualisticaDocumentAction(grauSlug, key) {
  const session = await getServerSession(authOptions);
  if (!canManageGrau(session, grauSlug)) return { error: "Sem permissão." };
  if (!key || !key.startsWith(`${grauSlug}/`))
    return { error: "Documento inválido." };

  try {
    await deleteRitualisticaDocument(key);
  } catch {
    return { error: "Erro ao excluir o documento." };
  }

  revalidatePath(`/portal/ritualistica/${grauSlug}`);
  revalidatePath(`/portal/ritualistica/${grauSlug}/gestao`);
  return { success: true };
}
