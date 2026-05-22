import { z } from "zod";

const createEventsSchema = z.object({
  title: z.string({ error: "Título é obrigatório" }).min(1),
  description: z.string().optional().nullable(),
  lodge: z.number().int().optional().nullable(),
  event_date: z.iso
    .date({ error: "Data do evento inválida. Use o formato AAAA-MM-DD" })
    .refine((date) => date >= new Date().toISOString().slice(0, 10), {
      message: "A data do evento não pode ser no passado",
    }),
  event_time: z.string().optional().nullable(),
  location: z.string().optional().nullable(),
  type: z.enum(["Sessões Magnas", "Eventos"], {
    error: "Tipo é obrigatório. Use: Sessões Magnas ou Eventos",
  }),
  status: z.enum(["upcoming", "done"], {
    error: "Status é obrigatório. Use: upcoming ou done",
  }),
});

const updateEventsSchema = createEventsSchema.partial();

export { createEventsSchema, updateEventsSchema };
