"use server";

import { getServerSession } from "next-auth";
import { revalidatePath } from "next/cache";
import { authOptions } from "@/lib/auth";
import lodgeService from "@/services/lodges";
import { RITES } from "@/lib/schemas/lodges";
import { requireGob } from "@/lib/authz";
import { slugify } from "@/lib/slugify";
import { uploadSiteImage } from "@/lib/siteImagesUpload";

const FIELD_LABELS = {
  id: "Número/ID",
  name: "Nome",
  cnpj: "CNPJ",
  rite: "Rito",
};

function friendlyDbError(err) {
  if (err.code === "23502") {
    const field = FIELD_LABELS[err.column] ?? err.column;
    return `O campo "${field}" é obrigatório.`;
  }
  return null;
}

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

async function applyLogoUpload(formData, data) {
  const logo = formData.get("logo");
  if (!(logo instanceof File) || logo.size === 0) return null;

  if (logo.type !== "image/png") {
    return {
      error: "A logo deve ser um arquivo PNG.",
      field: "logo",
      values: data,
    };
  }

  const fileName = slugify(data.name, { separator: "_" });
  const key = `lojas/${fileName}.png`;

  try {
    await uploadSiteImage(key, logo);
  } catch (err) {
    console.error(err);
    return { error: "Erro ao enviar a logo.", values: data };
  }

  data.logo_url = key;
  return null;
}

export async function createLodgeAction(_prev, formData) {
  const session = await getServerSession(authOptions);
  const err = requireGob(session);
  if (err) return { error: err };

  const data = parseFormData(formData);

  if (!data.id || !data.name || !data.rite || !data.cnpj) {
    const field = !data.id
      ? "id"
      : !data.name
        ? "name"
        : !data.rite
          ? "rite"
          : "cnpj";
    return {
      error: "ID, nome, rito e CNPJ são obrigatórios.",
      field,
      values: data,
    };
  }
  if (!RITES.includes(data.rite))
    return { error: "Rito inválido.", field: "rite", values: data };

  const logoError = await applyLogoUpload(formData, data);
  if (logoError) return logoError;

  const slug = slugify(data.name);

  try {
    await lodgeService.createLodge({ ...data, slug });
  } catch (err) {
    if (err.code === "23505" && err.constraint?.includes("cnpj"))
      return { error: "CNPJ já cadastrado.", field: "cnpj", values: data };
    if (err.code === "23505" && err.constraint?.includes("slug"))
      return {
        error: "Já existe uma loja com nome semelhante.",
        field: "name",
        values: data,
      };
    if (err.code === "23505")
      return { error: "ID já cadastrado.", field: "id", values: data };
    const friendly = friendlyDbError(err);
    if (friendly) return { error: friendly, field: err.column, values: data };
    console.error(err);
    return { error: "Erro ao salvar a loja.", values: data };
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

  if (!data.id || !data.name || !data.rite || !data.cnpj) {
    const field = !data.id
      ? "id"
      : !data.name
        ? "name"
        : !data.rite
          ? "rite"
          : "cnpj";
    return {
      error: "ID, nome, rito e CNPJ são obrigatórios.",
      field,
      values: data,
    };
  }
  if (!RITES.includes(data.rite))
    return { error: "Rito inválido.", field: "rite", values: data };

  const logoError = await applyLogoUpload(formData, data);
  if (logoError) return logoError;

  const slug = slugify(data.name);

  try {
    await lodgeService.updateLodge(data.id, { ...data, slug });
  } catch (err) {
    if (err.message === "Loja não encontrada")
      return { error: "Loja não encontrada.", values: data };
    if (err.code === "23505" && err.constraint?.includes("cnpj"))
      return {
        error: "CNPJ já cadastrado por outra loja.",
        field: "cnpj",
        values: data,
      };
    if (err.code === "23505" && err.constraint?.includes("slug"))
      return {
        error: "Já existe uma loja com nome semelhante.",
        field: "name",
        values: data,
      };
    const friendly = friendlyDbError(err);
    if (friendly) return { error: friendly, field: err.column, values: data };
    console.error(err);
    return { error: "Erro ao atualizar a loja.", values: data };
  }
  revalidatePath("/lojas-jurisdicionadas");
  revalidatePath(`/lojas-jurisdicionadas/${slug}`);
  return { success: true };
}
