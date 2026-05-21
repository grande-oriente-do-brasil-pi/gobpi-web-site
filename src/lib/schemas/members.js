import { z } from "zod";

const createMemberSchema = z.object({
  id: z.string({ error: "CIM é obrigatório" }).min(1),
  name: z.string({ error: "Nome é obrigatório" }).min(1),
  degree: z.enum(
    ["Aprendiz Maçom", "Companheiro Maçom", "Mestre Maçom", "Mestre Instalado"],
    {
      error:
        "Grau é obrigatório. Use: Aprendiz Maçom, Companheiro Maçom, Mestre Maçom ou Mestre Instalado",
    },
  ),
  status: z
    .enum(["active", "inactive", "suspended"], {
      error: "Status inválido. Use: active, inactive ou suspended",
    })
    .default("active"),
  email: z.email({ error: "E-mail inválido" }).optional(),
  telephone_number: z.string().optional(),
  initiation_date: z.iso
    .date({ error: "Data de iniciação inválida. Use o formato AAAA-MM-DD" })
    .optional(),
  elevation_date: z.iso
    .date({ error: "Data de elevação inválida. Use o formato AAAA-MM-DD" })
    .optional(),
  exaltation_date: z.iso
    .date({ error: "Data de exaltação inválida. Use o formato AAAA-MM-DD" })
    .optional(),
  installation_date: z.iso
    .date({ error: "Data de instalação inválida. Use o formato AAAA-MM-DD" })
    .optional(),
  title: z.string().optional().nullable(),
  obs: z.string().optional().nullable(),
  password: z
    .string()
    .min(6, { error: "Senha deve ter no mínimo 6 caracteres" })
    .optional(),
});

const updateMemberSchema = createMemberSchema.omit({ id: true }).partial();

export { createMemberSchema, updateMemberSchema };
