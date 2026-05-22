import { eventsRepository } from "infra/repository";

async function getEvents(filters) {
  return await eventsRepository.getAll(filters);
}

async function getEvent(id) {
  return await eventsRepository.getById(id);
}

async function createEvent(eventData) {
  return await eventsRepository.create(eventData);
}

async function updateEvent(id, eventData) {
  const existingEvent = await eventsRepository.getById(id);
  if (!existingEvent) {
    throw new Error("Evento não encontrado");
  }
  return await eventsRepository.update(id, eventData);
}

async function deleteEvent(id) {
  const existingEvent = await eventsRepository.getById(id);
  if (!existingEvent) {
    throw new Error("Evento não encontrado");
  }
  return await eventsRepository.deleteEvent(id);
}

export default {
  getEvent,
  getEvents,
  createEvent,
  deleteEvent,
  updateEvent,
};
