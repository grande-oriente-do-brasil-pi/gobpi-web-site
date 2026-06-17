"use server";

import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { membersRepository, gobPositionsRepository } from "infra/repository";
import { hashPassword } from "@/lib/password";

const DEGREES = ["Aprendiz Maçom", "Companheiro Maçom", "Mestre Maçom", "Mestre Instalado"];

function normalizeFirst(name) {
  return name
    .split(" ")[0]
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-zA-Z0-9]/g, "");
}

function requireGob(session) {
  if (!session?.user?.gobPosition) return "Sem permissão.";
  return null;
}

function parseFormData(formData) {
  const id = formData.get("id")?.toString().trim();
  const name = formData.get("name")?.toString().trim();
  const degree = formData.get("degree")?.toString().trim();
  const status = formData.get("status")?.toString() || "active";
  const telephone_number =
    formData.get("telephone_number")?.toString().trim() || null;
  const email = formData.get("email")?.toString().trim() || null;
  const initiation_date = formData.get("initiation_date")?.toString() || null;
  const elevation_date = formData.get("elevation_date")?.toString() || null;
  const exaltation_date = formData.get("exaltation_date")?.toString() || null;
  const installation_date =
    formData.get("installation_date")?.toString() || null;
  const gob_position = formData.get("gob_position")?.toString().trim() || null;
  const title = formData.get("title")?.toString().trim() || null;
  const obs = formData.get("obs")?.toString().trim() || null;

  // lodges: submitted as lodge_ids[] (multiple), lodge_primary (single value), lodge_position_[id]
  const lodge_ids = formData.getAll("lodge_ids").map((v) => v.toString());
  const lodge_primary = formData.get("lodge_primary")?.toString() || null;
  const lodges = lodge_ids.map((lodge_id) => ({
    lodge_id,
    is_primary: lodge_id === lodge_primary,
    position:
      formData.get(`lodge_position_${lodge_id}`)?.toString().trim() || null,
  }));

  return {
    id,
    name,
    degree,
    status,
    telephone_number,
    email,
    initiation_date,
    elevation_date,
    exaltation_date,
    installation_date,
    gob_position,
    title,
    obs,
    lodges,
  };
}

export async function createMemberAction(_prev, formData) {
  const session = await getServerSession(authOptions);
  const err = requireGob(session);
  if (err) return { error: err };

  const {
    id,
    name,
    degree,
    status,
    telephone_number,
    email,
    initiation_date,
    elevation_date,
    exaltation_date,
    installation_date,
    gob_position,
    title,
    obs,
    lodges,
  } = parseFormData(formData);

  if (!id || !name || !degree)
    return { error: "CIM, nome e grau são obrigatórios." };
  if (!DEGREES.includes(degree)) return { error: "Grau inválido." };

  const password = await hashPassword(
    `${normalizeFirst(name)}${id}`.toLowerCase(),
  );

  try {
    await membersRepository.create({
      id,
      name,
      degree,
      status,
      telephone_number,
      email,
      initiation_date,
      elevation_date,
      exaltation_date,
      installation_date,
      title,
      obs,
      password,
    });
    if (lodges.length > 0) await membersRepository.setMemberLodges(id, lodges);
    await gobPositionsRepository.create(id, gob_position);
  } catch (err) {
    if (err.code === "23505" && err.constraint?.includes("position"))
      return { error: "Esse cargo já está ocupado por outro membro." };
    if (err.code === "23505") return { error: "CIM já cadastrado." };
    console.error(err);
    return { error: "Erro ao salvar o membro." };
  }
  return { success: true };
}

export async function resetPasswordAction(id) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.gobPosition) return { error: "Sem permissão." };

  const member = await membersRepository.findByIdFull(id);
  if (!member) return { error: "Membro não encontrado." };

  const hash = await hashPassword(
    `${normalizeFirst(member.name)}${id}`.toLowerCase(),
  );

  try {
    await membersRepository.updatePassword(id, hash);
  } catch (err) {
    console.error(err);
    return { error: "Erro ao resetar a senha." };
  }
  return { success: true };
}

export async function updateMemberAction(_prev, formData) {
  const session = await getServerSession(authOptions);
  const err = requireGob(session);
  if (err) return { error: err };

  const {
    id,
    name,
    degree,
    status,
    telephone_number,
    email,
    initiation_date,
    elevation_date,
    exaltation_date,
    installation_date,
    gob_position,
    title,
    obs,
    lodges,
  } = parseFormData(formData);

  if (!id || !name || !degree)
    return { error: "CIM, nome e grau são obrigatórios." };
  if (!DEGREES.includes(degree)) return { error: "Grau inválido." };

  try {
    await membersRepository.update(id, {
      name,
      degree,
      status,
      telephone_number,
      email,
      initiation_date,
      elevation_date,
      exaltation_date,
      installation_date,
      title,
      obs,
    });
    await membersRepository.setMemberLodges(id, lodges);
    await gobPositionsRepository.create(id, gob_position);
  } catch (err) {
    if (err.code === "23505" && err.constraint?.includes("position"))
      return { error: "Esse cargo já está ocupado por outro membro." };
    console.error(err);
    return { error: "Erro ao atualizar o membro." };
  }
  return { success: true };
}
