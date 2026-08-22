"use server";

import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { membersRepository } from "infra/repository";
import memberService from "@/services/members";

export async function updateProfileAction(_prev, formData) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.cim) return { error: "Sessão expirada." };

  const name = formData.get("name")?.toString().trim();
  const email = formData.get("email")?.toString().trim() || null;
  const telephone_number = formData.get("telephone_number")?.toString().trim() || null;
  const degree = formData.get("degree")?.toString().trim() || null;
  const title = formData.get("title")?.toString().trim() || null;
  const obs = formData.get("obs")?.toString().trim() || null;
  const initiation_date = formData.get("initiation_date")?.toString() || null;
  const elevation_date = formData.get("elevation_date")?.toString() || null;
  const exaltation_date = formData.get("exaltation_date")?.toString() || null;
  const installation_date = formData.get("installation_date")?.toString() || null;

  const values = {
    name,
    email,
    telephone_number,
    degree,
    title,
    obs,
    initiation_date,
    elevation_date,
    exaltation_date,
    installation_date,
  };

  if (!name)
    return { error: "O nome é obrigatório.", field: "name", values };

  const member = await membersRepository.findByIdFull(session.user.cim);
  if (!member) return { error: "Membro não encontrado.", values };

  const isAdmin = !!session.user.gobPosition;

  const appliedValues = {
    name,
    email,
    telephone_number,
    obs,
    title: isAdmin ? title : member.title,
    degree:            isAdmin ? (degree || member.degree)         : member.degree,
    initiation_date:   isAdmin ? initiation_date                   : member.initiation_date,
    elevation_date:    isAdmin ? elevation_date                    : member.elevation_date,
    exaltation_date:   isAdmin ? exaltation_date                   : member.exaltation_date,
    installation_date: isAdmin ? installation_date                 : member.installation_date,
  };

  try {
    await memberService.updateMember(session.user.cim, {
      ...appliedValues,
      status: member.status,
    });
  } catch (err) {
    console.error(err);
    return { error: "Erro ao atualizar os dados.", values };
  }
  // Devolve os valores efetivamente salvos: como este form não navega nem
  // recarrega em caso de sucesso, sem isso os campos voltariam a mostrar
  // os dados antigos (o React reseta o form para o defaultValue atual).
  return { success: true, values: appliedValues };
}

export async function changePasswordAction(_prev, formData) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.cim) return { error: "Sessão expirada." };

  const current = formData.get("current_password")?.toString();
  const newPass = formData.get("new_password")?.toString();
  const confirm = formData.get("confirm_password")?.toString();

  if (!current || !newPass || !confirm) return { error: "Preencha todos os campos." };
  if (newPass.length < 6)
    return {
      error: "A nova senha deve ter ao menos 6 caracteres.",
      field: "new_password",
    };
  if (newPass !== confirm)
    return { error: "As senhas não coincidem.", field: "confirm_password" };

  try {
    await memberService.changeOwnPassword(session.user.cim, current, newPass);
  } catch (err) {
    if (err.message === "Membro não encontrado")
      return { error: "Membro não encontrado." };
    if (err.message === "Senha atual incorreta")
      return {
        error: "Senha atual incorreta.",
        field: "current_password",
      };
    console.error(err);
    return { error: "Erro ao alterar a senha." };
  }
  return { success: true };
}
