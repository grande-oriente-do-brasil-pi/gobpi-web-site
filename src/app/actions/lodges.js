"use server";

import { getServerSession } from "next-auth";
import { revalidatePath } from "next/cache";
import { authOptions } from "@/lib/auth";
import { lodgesRepository } from "infra/repository";
import { RITES } from "@/lib/schemas/lodges";
import { requireGob } from "@/lib/authz";
import { slugify } from "@/lib/slugify";

function parseFormData(formData) {
  const id = formData.get("id")?.toString().trim();
  const name = formData.get("name")?.toString().trim();
  const cnpj = formData.get("cnpj")?.toString().trim() || null;
  const rite = formData.get("rite")?.toString().trim();
  const status = formData.get("status")?.toString() || "active";
  const founding_date = formData.get("founding_date")?.toString() || null;
  const region = formData.get("region")?.toString().trim() || null;
  const state = formData.get("state")?.toString().trim() || null;
  const city = formData.get("city")?.toString().trim() || null;
  const email = formData.get("email")?.toString().trim() || null;
  const phone = formData.get("phone")?.toString().trim() || null;
  const meeting_day = formData.get("meeting_day")?.toString() || null;
  const meeting_frequency =
    formData.get("meeting_frequency")?.toString() || null;
  const about = formData.get("about")?.toString().trim() || null;

  const address = {
    zip_code: formData.get("zip_code")?.toString().trim() || null,
    street_name: formData.get("street_name")?.toString().trim() || null,
    street_number: formData.get("street_number")?.toString().trim() || null,
    neighborhood: formData.get("neighborhood")?.toString().trim() || null,
  };

  return {
    id,
    name,
    cnpj,
    rite,
    status,
    founding_date,
    region,
    state,
    city,
    email,
    phone,
    meeting_day,
    meeting_frequency,
    about,
    address,
  };
}

export async function createLodgeAction(_prev, formData) {
  const session = await getServerSession(authOptions);
  const err = requireGob(session);
  if (err) return { error: err };

  const data = parseFormData(formData);

  if (!data.id || !data.name || !data.rite)
    return { error: "ID, nome e rito são obrigatórios." };
  if (!RITES.includes(data.rite)) return { error: "Rito inválido." };

  const slug = slugify(data.name);

  try {
    await lodgesRepository.create({ ...data, slug });
  } catch (err) {
    if (err.code === "23505" && err.constraint?.includes("cnpj"))
      return { error: "CNPJ já cadastrado." };
    if (err.code === "23505" && err.constraint?.includes("slug"))
      return { error: "Já existe uma loja com nome semelhante." };
    if (err.code === "23505") return { error: "ID já cadastrado." };
    console.error(err);
    return { error: "Erro ao salvar a loja." };
  }
  revalidatePath("/lojas-jurisdicionadas");
  revalidatePath(`/lojas-jurisdicionadas/${slug}`);
  return { success: true };
}

export async function updateLodgeAction(_prev, formData) {
  const session = await getServerSession(authOptions);
  const err = requireGob(session);
  if (err) return { error: err };

  const data = parseFormData(formData);

  if (!data.id || !data.name || !data.rite)
    return { error: "ID, nome e rito são obrigatórios." };
  if (!RITES.includes(data.rite)) return { error: "Rito inválido." };

  const slug = slugify(data.name);

  try {
    await lodgesRepository.update(data.id, { ...data, slug });
  } catch (err) {
    if (err.code === "23505" && err.constraint?.includes("cnpj"))
      return { error: "CNPJ já cadastrado por outra loja." };
    if (err.code === "23505" && err.constraint?.includes("slug"))
      return { error: "Já existe uma loja com nome semelhante." };
    console.error(err);
    return { error: "Erro ao atualizar a loja." };
  }
  revalidatePath("/lojas-jurisdicionadas");
  revalidatePath(`/lojas-jurisdicionadas/${slug}`);
  return { success: true };
}
