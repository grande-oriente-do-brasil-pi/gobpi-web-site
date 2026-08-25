"use server";

import { getServerSession } from "next-auth";
import { revalidatePath } from "next/cache";
import { authOptions } from "@/lib/auth";
import { putDocumentoAdm, deleteDocumentoAdm } from "@/lib/documentosAdm";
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

  if (!name) return { error: "Informe o nome do arquivo." };
  if (!file || typeof file === "string" || file.size === 0)
    return { error: "Selecione um arquivo." };

  const extension = ALLOWED_TYPES[file.type];
  if (!extension)
    return { error: "Apenas arquivos Word (.doc ou .docx) são aceitos." };

  const key = sanitizeFileName(name, extension);
  if (!key) return { error: "Nome de arquivo inválido." };

  const buffer = Buffer.from(await file.arrayBuffer());

  try {
    await putDocumentoAdm(key, buffer, file.type);
  } catch {
    return { error: "Erro ao enviar o arquivo para o armazenamento." };
  }

  revalidatePath("/portal/documentos-adm");
  revalidatePath("/portal/documentos-adm/gestao");
  return { success: true, key };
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
