"use server";

import { getServerSession } from "next-auth";
import { revalidatePath } from "next/cache";
import { authOptions } from "@/lib/auth";
import { eventsRepository } from "infra/repository";

function parseFormData(formData) {
  return {
    title: formData.get("title")?.toString().trim() || null,
    description: formData.get("description")?.toString().trim() || null,
    event_date: formData.get("event_date")?.toString() || null,
    event_time: formData.get("event_time")?.toString() || null,
    location: formData.get("location")?.toString().trim() || null,
    type: formData.get("type")?.toString() || null,
    status: formData.get("status")?.toString() || "upcoming",
  };
}

export async function createEventAction(_prevState, formData) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.gobPosition) return { error: "Sem permissão." };

  const data = parseFormData(formData);
  if (!data.title)
    return { error: "Título é obrigatório.", field: "title", values: data };
  if (!data.event_date)
    return { error: "Data é obrigatória.", field: "event_date", values: data };
  if (!data.type)
    return { error: "Tipo é obrigatório.", field: "type", values: data };

  try {
    await eventsRepository.create(data);
  } catch {
    return { error: "Erro ao criar evento.", values: data };
  }
  revalidatePath("/portal/agenda");
  return { success: true };
}

export async function updateEventAction(_prevState, formData) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.gobPosition) return { error: "Sem permissão." };

  const id = formData.get("id")?.toString();
  if (!id) return { error: "ID inválido." };

  const data = parseFormData(formData);
  if (!data.title)
    return { error: "Título é obrigatório.", field: "title", values: data };
  if (!data.event_date)
    return { error: "Data é obrigatória.", field: "event_date", values: data };
  if (!data.type)
    return { error: "Tipo é obrigatório.", field: "type", values: data };

  try {
    await eventsRepository.update(id, data);
  } catch {
    return { error: "Erro ao atualizar evento.", values: data };
  }
  revalidatePath("/portal/agenda");
  return { success: true };
}

export async function deleteEventAction(id) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.gobPosition) return { error: "Sem permissão." };

  let err = null;
  try {
    await eventsRepository.deleteEvent(id);
  } catch {
    err = "Erro ao excluir evento.";
  }
  if (err) return { error: err };
  revalidatePath("/portal/agenda");
  return { success: true };
}
