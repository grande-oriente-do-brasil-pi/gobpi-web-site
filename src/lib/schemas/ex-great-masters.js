import { z } from "zod";

const createExGreatMasterSchema = z.object({
  name: z.string({ error: "Nome é obrigatório" }).min(1),
  start_year: z
    .number()
    .int({ error: "O ano de começo deve ser um número inteiro" })
    .min(1900, { error: "Ano de começo inválido" })
    .max(new Date().getFullYear() + 4, {
      error: "O ano de começo não pode ser no futuro",
    }),
  end_year: z
    .number()
    .int({ error: "O ano de término deve ser um número inteiro" })
    .min(1900, { error: "Ano de término inválido" })
    .max(new Date().getFullYear() + 4, {
      error: "O ano de término não pode ser mais de 4 anos no futuro",
    }),
  condition: z.enum(["Eleito", "em Exercício"], {
    error: "Condição é obrigatória. Use: Eleito ou em Exercício",
  }),
  photo_url: z.string().optional().nullable(),
});

const updateExGreatMasterSchema = createExGreatMasterSchema.partial();

export { createExGreatMasterSchema, updateExGreatMasterSchema };
