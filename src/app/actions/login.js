"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  membersRepository,
  semiannualWordsRepository,
  gobPositionsRepository,
} from "infra/repository";
import { hashPassword } from "src/lib/password.js";

export async function loginAction(prevState, formData) {
  const cim = formData.get("cim")?.toString().trim();
  const palavra = formData.get("palavra")?.toString().trim();

  if (!cim || !palavra) {
    return { error: "Preencha todos os campos." };
  }

  let member;
  let validWords;
  let lodges;
  let gobPosition;

  try {
    [member, validWords, lodges, gobPosition] = await Promise.all([
      membersRepository.findById(cim),
      semiannualWordsRepository.getTwoMostRecent(),
      membersRepository.getMemberLodges(cim),
      gobPositionsRepository.getGobPosition(cim),
    ]);
  } catch {
    return { error: "Erro ao conectar ao servidor. Tente novamente." };
  }

  if (!member) {
    return { error: "Cadastro não encontrado." };
  }

  if (member.status !== "active") {
    return { error: "Cadastro inativo. Contate o GOB-PI." };
  }

  const inputHash = hashPassword(palavra);
  console.log("Input hash:", inputHash);
  console.log(palavra);
  console.log("Valid words:", validWords);
  const wordMatches = validWords.some((w) => w.word_hash === inputHash);

  if (!wordMatches) {
    return { error: "Palavra semestral incorreta." };
  }

  const cookieStore = await cookies();
  cookieStore.set(
    "member_session",
    JSON.stringify({
      cim: member.id,
      name: member.name,
      lodges:
        lodges.map((l) => ({ id: l.id, name: l.name, position: l.position })) ||
        [],
      gob_position: gobPosition,
    }),
    {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 1, // 8 horas
      path: "/",
    },
  );

  redirect("/portal");
}
