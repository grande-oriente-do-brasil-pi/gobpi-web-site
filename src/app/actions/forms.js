"use server";

import { formsRepository } from "infra/repository";
import { LIKERT_OPTIONS, FORM_LIMITS } from "@/lib/formOptions";

const LIKERT_VALUES = new Set(LIKERT_OPTIONS.map((o) => o.value));

function cleanText(value, max) {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed ? trimmed.slice(0, max) : null;
}

// Monta as respostas a partir das perguntas do formulário, ignorando
// qualquer chave enviada que não corresponda a uma pergunta.
function buildAnswers(questions, rawAnswers) {
  const answers = {};

  for (const question of questions) {
    const raw = rawAnswers?.[question.id] ?? {};

    if (question.type === "likert") {
      if (!LIKERT_VALUES.has(raw.value))
        return { error: "Responda todas as afirmações.", field: question.id };
      answers[question.id] = {
        value: raw.value,
        comment: cleanText(raw.comment, FORM_LIMITS.comment),
      };
    } else if (question.type === "text") {
      const value = cleanText(raw.value, FORM_LIMITS.text);
      if (value) answers[question.id] = { value };
    }
  }

  return { answers };
}

// Ação pública (sem login): o irmão pode responder anonimamente.
export async function submitFormResponseAction(payload) {
  // Honeypot: campo invisível que só robôs preenchem.
  if (payload?.website) return { success: true };

  let form;
  try {
    form = await formsRepository.findActive();
  } catch (err) {
    console.error(err);
    return { error: "Erro ao enviar. Tente novamente mais tarde." };
  }

  if (!form || form.id !== payload?.formId)
    return {
      error: "Esta pesquisa foi encerrada. Recarregue a página.",
    };

  const { answers, error, field } = buildAnswers(
    form.questions,
    payload.answers,
  );
  if (error) return { error, field };

  try {
    await formsRepository.createResponse({
      form_id: form.id,
      name: cleanText(payload.name, FORM_LIMITS.name),
      cim: cleanText(payload.cim, FORM_LIMITS.cim),
      answers,
    });
  } catch (err) {
    console.error(err);
    return { error: "Erro ao enviar. Tente novamente mais tarde." };
  }

  return { success: true };
}
