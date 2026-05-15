"use server";

import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { membersRepository } from "infra/repository";

const DEGREES = ["Aprendiz", "Companheiro", "Mestre"];

function requireGob(session) {
  if (!session?.user?.gobPosition) return "Sem permissão.";
  return null;
}

export async function createMemberAction(_prev, formData) {
  const session = await getServerSession(authOptions);
  const err = requireGob(session);
  if (err) return { error: err };

  const id = formData.get("id")?.toString().trim();
  const name = formData.get("name")?.toString().trim();
  const degree = formData.get("degree")?.toString().trim();
  const status = formData.get("status")?.toString() || "active";
  const telephone_number = formData.get("telephone_number")?.toString().trim() || null;
  const email = formData.get("email")?.toString().trim() || null;
  const initiation_date = formData.get("initiation_date")?.toString() || null;
  const elevation_date = formData.get("elevation_date")?.toString() || null;
  const exaltation_date = formData.get("exaltation_date")?.toString() || null;
  const installation_date = formData.get("installation_date")?.toString() || null;

  if (!id || !name || !degree) return { error: "CIM, nome e grau são obrigatórios." };
  if (!DEGREES.includes(degree)) return { error: "Grau inválido." };

  try {
    await membersRepository.insert({ id, name, degree, status, telephone_number, email,
      initiation_date, elevation_date, exaltation_date, installation_date });
  } catch (err) {
    if (err.code === "23505") return { error: "CIM já cadastrado." };
    console.error(err);
    return { error: "Erro ao salvar o membro." };
  }
  return { success: true };
}

export async function updateMemberAction(_prev, formData) {
  const session = await getServerSession(authOptions);
  const err = requireGob(session);
  if (err) return { error: err };

  const id = formData.get("id")?.toString().trim();
  const name = formData.get("name")?.toString().trim();
  const degree = formData.get("degree")?.toString().trim();
  const status = formData.get("status")?.toString() || "active";
  const telephone_number = formData.get("telephone_number")?.toString().trim() || null;
  const email = formData.get("email")?.toString().trim() || null;
  const initiation_date = formData.get("initiation_date")?.toString() || null;
  const elevation_date = formData.get("elevation_date")?.toString() || null;
  const exaltation_date = formData.get("exaltation_date")?.toString() || null;
  const installation_date = formData.get("installation_date")?.toString() || null;

  if (!id || !name || !degree) return { error: "CIM, nome e grau são obrigatórios." };
  if (!DEGREES.includes(degree)) return { error: "Grau inválido." };

  try {
    await membersRepository.update(id, { name, degree, status, telephone_number, email,
      initiation_date, elevation_date, exaltation_date, installation_date });
  } catch (err) {
    console.error(err);
    return { error: "Erro ao atualizar o membro." };
  }
  return { success: true };
}
