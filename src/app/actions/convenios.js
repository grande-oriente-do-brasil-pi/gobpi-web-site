"use server";

import { getServerSession } from "next-auth";
import { revalidatePath } from "next/cache";
import { authOptions } from "@/lib/auth";
import conveniosService from "@/services/convenios";
import { conveniosRepository } from "infra/repository";
import { requireGob } from "@/lib/authz";
import { slugify } from "@/lib/slugify";
import { uploadSiteImage } from "@/lib/siteImagesUpload";
import { CONVENIO_CATEGORIES } from "@/lib/convenioCategories";

const ALLOWED_LOGO_TYPES = ["image/png", "image/jpeg"];

function parseFormData(formData) {
  return {
    name: formData.get("name")?.toString().trim() || null,
    discount: formData.get("discount")?.toString().trim() || null,
    phone: formData.get("phone")?.toString().trim() || null,
    category: formData.get("category")?.toString().trim() || null,
    website_url: formData.get("website_url")?.toString().trim() || null,
    is_active: formData.get("is_active") === "on",
  };
}

function parseAddresses(formData) {
  const raw = formData.get("addresses")?.toString();
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((a) => a?.address?.trim())
      .map((a) => ({
        label: a.label?.trim() || null,
        address: a.address.trim(),
        city: a.city?.trim() || null,
        phone: a.phone?.trim() || null,
        is_primary: !!a.is_primary,
      }));
  } catch {
    return [];
  }
}

function validate(data) {
  if (!data.name) return { message: "Nome é obrigatório.", field: "name" };
  if (!data.discount)
    return { message: "Desconto é obrigatório.", field: "discount" };
  if (!data.category || !CONVENIO_CATEGORIES.some((c) => c.value === data.category))
    return { message: "Categoria inválida.", field: "category" };
  return null;
}

async function applyLogoUpload(formData, data) {
  const logo = formData.get("logo");
  if (!(logo instanceof File) || logo.size === 0) return null;

  if (!ALLOWED_LOGO_TYPES.includes(logo.type)) {
    return {
      error: "A logo deve ser um arquivo PNG ou JPEG.",
      field: "logo",
      values: data,
    };
  }

  const extension = logo.type === "image/png" ? "png" : "jpg";
  const fileName = slugify(data.name, { separator: "_" });
  const key = `convenios/${fileName}.${extension}`;

  try {
    await uploadSiteImage(key, logo);
  } catch (err) {
    console.error(err);
    return { error: "Erro ao enviar a logo.", values: data };
  }

  data.logo_url = key;
  return null;
}

export async function createConvenioAction(_prevState, formData) {
  const session = await getServerSession(authOptions);
  const permissionError = requireGob(session);
  if (permissionError) return { error: permissionError };

  const data = parseFormData(formData);
  const validationError = validate(data);
  if (validationError)
    return {
      error: validationError.message,
      field: validationError.field,
      values: data,
    };

  const logoError = await applyLogoUpload(formData, data);
  if (logoError) return logoError;

  const addresses = parseAddresses(formData);

  try {
    await conveniosService.createConvenio({ ...data, addresses });
  } catch (err) {
    console.error(err);
    return { error: "Erro ao criar convênio.", values: data };
  }
  revalidatePath("/portal/convenios");
  revalidatePath("/convenios");
  return { success: true };
}

export async function updateConvenioAction(_prevState, formData) {
  const session = await getServerSession(authOptions);
  const permissionError = requireGob(session);
  if (permissionError) return { error: permissionError };

  const id = formData.get("id")?.toString();
  if (!id) return { error: "ID inválido." };

  const data = parseFormData(formData);
  const validationError = validate(data);
  if (validationError)
    return {
      error: validationError.message,
      field: validationError.field,
      values: data,
    };

  const logoError = await applyLogoUpload(formData, data);
  if (logoError) return logoError;

  const addresses = parseAddresses(formData);

  try {
    await conveniosService.updateConvenio(id, { ...data, addresses });
  } catch (err) {
    if (err.message === "Convênio não encontrado")
      return { error: "Convênio não encontrado.", values: data };
    console.error(err);
    return { error: "Erro ao atualizar convênio.", values: data };
  }
  revalidatePath("/portal/convenios");
  revalidatePath("/convenios");
  return { success: true };
}

export async function deleteConvenioAction(id) {
  const session = await getServerSession(authOptions);
  const permissionError = requireGob(session);
  if (permissionError) return { error: permissionError };

  try {
    await conveniosRepository.deleteConvenio(id);
  } catch (err) {
    console.error(err);
    return { error: "Erro ao excluir convênio." };
  }
  revalidatePath("/portal/convenios");
  revalidatePath("/convenios");
  return { success: true };
}
