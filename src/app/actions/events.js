"use server";

import { getServerSession } from "next-auth";
import { revalidatePath } from "next/cache";
import { authOptions } from "@/lib/auth";
import eventsService from "@/services/events";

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
    await eventsService.createEvent(data);
  } catch (err) {
    console.error(err);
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
    await eventsService.updateEvent(id, data);
  } catch (err) {
    if (err.message === "Evento não encontrado")
      return { error: "Evento não encontrado.", values: data };
    console.error(err);
    return { error: "Erro ao atualizar evento.", values: data };
  }
  revalidatePath("/portal/agenda");
  return { success: true };
}

export async function deleteEventAction(id) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.gobPosition) return { error: "Sem permissão." };

  try {
    await eventsService.deleteEvent(id);
  } catch (err) {
    if (err.message === "Evento não encontrado")
      return { error: "Evento não encontrado." };
    console.error(err);
    return { error: "Erro ao excluir evento." };
  }
  revalidatePath("/portal/agenda");
  return { success: true };
}
