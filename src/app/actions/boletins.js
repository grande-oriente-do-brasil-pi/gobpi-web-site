"use server";

import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { putBoletin } from "@/lib/boletins";

export async function uploadBoletimAction(prevState, formData) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.gobPosition) return { error: "Sem permissão." };

  const rawNumber = formData.get("number")?.toString().trim();
  const year = formData.get("year")?.toString().trim();
  const file = formData.get("file");

  if (
    !rawNumber ||
    !year ||
    !file ||
    typeof file === "string" ||
    file.size === 0
  ) {
    return { error: "Preencha todos os campos." };
  }
  if (file.type !== "application/pdf") {
    return { error: "Apenas arquivos PDF são aceitos." };
  }

  const number = rawNumber.padStart(2, "0");
  const key = `BOL ${year}-${number}.pdf`;
  const buffer = Buffer.from(await file.arrayBuffer());

  try {
    await putBoletin(key, buffer);
  } catch {
    return { error: "Erro ao enviar o arquivo para o armazenamento." };
  }

  return { success: true, key };
}
