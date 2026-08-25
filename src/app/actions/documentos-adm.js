"use server";

import { getServerSession } from "next-auth";
import { revalidatePath } from "next/cache";
import { authOptions } from "@/lib/auth";
import {
  putDocumentoAdm,
  deleteDocumentoAdm,
  resolveDocumentoAdmKey,
  getDocumentoAdmDownloadUrl,
} from "@/lib/documentosAdm";
import { sanitizeFileName } from "@/lib/documentStore";

// Documentos administrativos são editáveis pelos irmãos, por isso Word
// (.doc/.docx) em vez de PDF — ver src/app/actions/ritualistica.js para PDF.
const ALLOWED_TYPES = {
  "application/msword": "doc",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
    "docx",
};

export async function uploadDocumentoAdmAction(_prevState, formData) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.gobPosition) return { error: "Sem permissão." };

  const name = formData.get("name")?.toString().trim();
  const file = formData.get("file");
  const resolution = formData.get("resolution")?.toString() || null;

  if (!name) return { error: "Informe o nome do arquivo." };
  if (!file || typeof file === "string" || file.size === 0)
    return { error: "Selecione um arquivo." };

  const extension = ALLOWED_TYPES[file.type];
  if (!extension)
    return { error: "Apenas arquivos Word (.doc ou .docx) são aceitos." };

  const desiredKey = sanitizeFileName(name, extension);
  if (!desiredKey) return { error: "Nome de arquivo inválido." };

  let finalKey;
  try {
    const result = await resolveDocumentoAdmKey(desiredKey, resolution);
    if (result.conflict)
      return { conflict: true, existingKey: result.existingKey };
    finalKey = result.key;
  } catch {
    return { error: "Erro ao verificar arquivos existentes." };
  }

  const buffer = Buffer.from(await file.arrayBuffer());

  try {
    await putDocumentoAdm(finalKey, buffer, file.type);
  } catch {
    return { error: "Erro ao enviar o arquivo para o armazenamento." };
  }

  revalidatePath("/portal/documentos-adm");
  revalidatePath("/portal/documentos-adm/gestao");
  return { success: true, key: finalKey };
}

// Gera o link de download só no clique — a checagem de sessão acontece
// aqui, no instante do download, não só quando a lista foi carregada.
export async function getDocumentoAdmDownloadUrlAction(key) {
  const session = await getServerSession(authOptions);
  if (!session) return { error: "Sessão expirada. Faça login novamente." };
  if (!key) return { error: "Documento inválido." };

  try {
    const url = await getDocumentoAdmDownloadUrl(key);
    return { url };
  } catch {
    return { error: "Erro ao gerar o link de download." };
  }
}

export async function deleteDocumentoAdmAction(key) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.gobPosition) return { error: "Sem permissão." };
  if (!key) return { error: "Documento inválido." };

  try {
    await deleteDocumentoAdm(key);
  } catch {
    return { error: "Erro ao excluir o documento." };
  }

  revalidatePath("/portal/documentos-adm");
  revalidatePath("/portal/documentos-adm/gestao");
  return { success: true };
}
