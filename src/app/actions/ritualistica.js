"use server";

import { getServerSession } from "next-auth";
import { revalidatePath } from "next/cache";
import { authOptions } from "@/lib/auth";
import { getDegreeBySlug, getDegreeRank } from "@/lib/degrees";
import { RITE_OPTIONS } from "@/lib/rites";
import {
  putRitualisticaDocument,
  deleteRitualisticaDocument,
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

  if (!name) return { error: "Informe o nome do arquivo." };
  if (!file || typeof file === "string" || file.size === 0)
    return { error: "Selecione um arquivo." };
  if (file.type !== "application/pdf")
    return { error: "Apenas arquivos PDF são aceitos." };

  const fileName = sanitizeFileName(name, "pdf");
  if (!fileName) return { error: "Nome de arquivo inválido." };

  const buffer = Buffer.from(await file.arrayBuffer());

  try {
    await putRitualisticaDocument(grauSlug, rite.slug, fileName, buffer);
  } catch {
    return { error: "Erro ao enviar o arquivo para o armazenamento." };
  }

  revalidatePath(`/portal/ritualistica/${grauSlug}`);
  revalidatePath(`/portal/ritualistica/${grauSlug}/gestao`);
  return { success: true, key: `${grauSlug}/${rite.slug}/${fileName}` };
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
