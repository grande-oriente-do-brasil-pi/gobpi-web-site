import { z } from "zod";

const createMemberLodgesSchema = z.object({
  member_id: z.string({ error: "ID do membro é obrigatório" }),
  lodge_id: z.number({ error: "ID da loja é obrigatório" }),
  is_primary: z.boolean().optional().default(false),
  position: z.string().optional().nullable(),
  joined_at: z.iso.date({
    error: "Data de admissão inválida. Use o formato AAAA-MM-DD",
  }),
  left_at: z.iso
    .date({ error: "Data de saída inválida. Use o formato AAAA-MM-DD" })
    .optional()
    .nullable(),
});

const updateMemberLodgesSchema = createMemberLodgesSchema
  .omit({ member_id: true, lodge_id: true })
  .partial();

export { createMemberLodgesSchema, updateMemberLodgesSchema };
