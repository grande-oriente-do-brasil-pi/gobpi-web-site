import { z } from "zod";

const gobEnum = [
  "Grão-Mestre Estadual",
  "Grão-Mestre Estadual Adjunto",
  "Secretário - Chefe de Gabinete",
  "Secretário - Guarda dos Selos",
  "Secretário - Administração e Patrimônio",
  "Secretário - Finanças",
  "Secretário - Orientação Ritualística",
  "Secretário - Orientação Ritualística Adjunto – Adonhiramita",
  "Secretário - Orientação Ritualística Adjunto – Brasileiro",
  "Secretário - Entidades Paramaçônicas",
  "Secretário - do Interior, Transporte e Hospedagem",
  "Secretário - Comunicação e Informática",
  "Secretário - Planejamento",
  "Diretor de Convênios e Contratos",
  "Secretário - Relações Institucionais e Governamentais",
  "Diretor do Museu do GOB-PI",
  "Assessor Especial do Grão-Mestrado",
  "Assessor Especial do Grão-Mestrado ",
];

const createGobPositionsSchema = z.object({
  member_id: z.string({ error: "CIM é obrigatório" }).min(1),
  position: z.enum(gobEnum, { error: "Posição inválida" }),
});

export { createGobPositionsSchema };
