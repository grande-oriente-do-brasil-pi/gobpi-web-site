import { z } from "zod";

const RITES = [
  "Rito de York",
  "Rito Moderno",
  "Rito Brasileiro",
  "Rito Escocês Antigo e Aceito",
  "Rito Escocês Retificado",
  "Rito Adonhiramita",
  "Rito Schröder",
];

const createLodgeSchema = z.object({
  id: z
    .number({ error: "ID é obrigatório e numérico" })
    .int({ error: "ID é obrigatório e numérico" })
    .min(1),
  name: z
    .string({ error: "Nome é obrigatório" })
    .min(1, { error: "Nome é obrigatório" }),
  cnpj: z.string({ error: "CNPJ é obrigatório" }).min(14).max(18),
  rite: z.enum(RITES, {
    error: `Rito é obrigatório. Use: ${RITES.slice(0, -1).join(", ")} ou ${RITES.at(-1)}`,
  }),
  slug: z.string().optional(),
  status: z
    .enum(["active", "inactive", "suspended"], {
      error: "Status inválido. Use: active, inactive ou suspended",
    })
    .default("active"),
  founding_date: z.iso
    .date({ error: "Data de fundação inválida. Use o formato AAAA-MM-DD" })
    .optional(),
  region: z
    .enum(["capital", "sul", "norte"], {
      error: "Região inválida. Use: capital, sul ou norte",
    })
    .optional(),
  state: z
    .string()
    .max(2, { error: "Estado deve ter no máximo 2 caracteres" })
    .optional(),
  city: z
    .string()
    .max(100, { error: "Cidade deve ter no máximo 100 caracteres" })
    .optional(),
  email: z.email({ error: "E-mail inválido" }).optional(),
  telephone_number: z.string().optional(),
  meeting_day: z
    .enum(
      [
        "segunda-feira",
        "terça-feira",
        "quarta-feira",
        "quinta-feira",
        "sexta-feira",
        "sábado",
      ],
      {
        error:
          "Dia da reunião inválido. Use: segunda-feira, terça-feira, quarta-feira, quinta-feira, sexta-feira ou sábado",
      },
    )
    .optional(),
  meeting_frequency: z
    .enum(["semanal", "quinzenal", "mensal"], {
      error:
        "Frequência da reunião inválido. Use: semanal, quinzenal ou mensal",
    })
    .optional(),
  about: z.string().optional(),
  logo_url: z
    .string()
    .max(255, { error: "URL da logo deve ter no máximo 255 caracteres" })
    .optional(),
  address: z
    .object({
      zip_code: z.string().optional(),
      street_name: z.string().optional(),
      street_number: z.string().optional(),
      neighborhood: z.string().optional(),
    })
    .optional(),
});

const updateLodgeSchema = createLodgeSchema.omit({ id: true }).partial();

export { createLodgeSchema, updateLodgeSchema, RITES };
