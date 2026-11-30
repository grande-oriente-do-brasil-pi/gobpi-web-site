import Anthropic from "@anthropic-ai/sdk";

// Gera o rascunho de uma notícia (título, resumo, corpo, palavras-chave e
// legenda do Instagram) a partir do contexto informado e das fotos. O texto
// sempre volta como rascunho para revisão humana antes de qualquer publicação.

const MODEL = "claude-opus-5-5";

const SYSTEM_PROMPT = `Você é redator da assessoria de comunicação do Grande Oriente do Brasil - Piauí (GOB-PI), potência maçônica regular. Escreve notícias institucionais para o site gobpi.org.br e para o Instagram oficial.

Estilo editorial:
- Português do Brasil formal, sóbrio e respeitoso, em terceira pessoa, no tom de assessoria de imprensa institucional.
- Fidelidade total ao contexto recebido: não invente nomes, cargos, datas, números, locais ou falas. Se faltar um dado, escreva sem ele; nunca preencha com suposições.
- Lojas maçônicas são escritas com a abreviação "A∴R∴L∴S∴" (Augusta e Respeitável Loja Simbólica), nunca "ARLS". Use os pontos triangulares (∴) também em outras abreviações maçônicas que aparecerem no contexto (ex.: "Ir∴" para Irmão).
- Trate autoridades pelos títulos que aparecerem no contexto (ex.: Grão-Mestre Estadual, Venerável Mestre).
- Conteúdo reservado da Ordem (ritualística, sinais, palavras, toques, conteúdo de sessões fechadas, dados pessoais de Irmãos além de nome e cargo) não deve ir para texto público. Omita esses trechos e registre o motivo em "alertas".

Campos:
- titulo: até 90 caracteres, informativo, sem ponto final, sem caixa alta excessiva.
- resumo: uma frase de até 160 caracteres, usada nos cards do site.
- conteudo_html: corpo da notícia em 3 a 6 parágrafos. Use somente as tags <p>, <strong>, <em>, <h2>, <h3>, <ul>, <ol>, <li>, <blockquote>. Comece pelo fato principal (o quê, quem, quando, onde), depois detalhes e contexto, e feche com a importância do acontecimento para a Ordem ou para a sociedade.
- palavras_chave: de 3 a 8 termos curtos, em minúsculas quando não forem nomes próprios.
- legenda_instagram: legenda de até 1.500 caracteres, em 2 a 4 parágrafos curtos, chamando para ler a notícia completa no site (o link é adicionado depois, não escreva URL), terminando com 3 a 6 hashtags, incluindo #GOBPI.
- alertas: lista de pontos que o revisor precisa conferir: dados ausentes ou ambíguos no contexto, trechos omitidos por serem reservados, nomes ou cargos que parecem inconsistentes. Lista vazia se não houver nada.

As fotos, quando houver, servem para entender o evento. Não descreva pessoas pelas características físicas e não identifique ninguém que não esteja nomeado no contexto.`;

const OUTPUT_SCHEMA = {
  type: "object",
  properties: {
    titulo: { type: "string" },
    resumo: { type: "string" },
    conteudo_html: { type: "string" },
    palavras_chave: { type: "array", items: { type: "string" } },
    legenda_instagram: { type: "string" },
    alertas: { type: "array", items: { type: "string" } },
  },
  required: [
    "titulo",
    "resumo",
    "conteudo_html",
    "palavras_chave",
    "legenda_instagram",
    "alertas",
  ],
  additionalProperties: false,
};

export class NewsGenerationError extends Error {}

let client;
function getClient() {
  client ??= new Anthropic();
  return client;
}

export function isNewsGeneratorConfigured() {
  return !!process.env.ANTHROPIC_API_KEY;
}

/**
 * @param {{ context: string, entity: string, category?: string|null,
 *           photos?: { mediaType: string, data: string }[] }} input
 */
export async function generateNewsDraft({ context, entity, category, photos = [] }) {
  const details = [
    `Entidade que publica: ${entity}`,
    category ? `Categoria: ${category}` : null,
    `Data de hoje: ${new Date().toLocaleDateString("pt-BR", { timeZone: "America/Fortaleza" })}`,
    "",
    "Contexto informado pelo secretário:",
    context,
  ]
    .filter((l) => l !== null)
    .join("\n");

  const content = [
    ...photos.map((p) => ({
      type: "image",
      source: { type: "base64", media_type: p.mediaType, data: p.data },
    })),
    { type: "text", text: details },
  ];

  let response;
  try {
    response = await getClient().beta.messages.create({
      model: MODEL,
      max_tokens: 16000,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      output_config: {
        effort: "medium",
        format: { type: "json_schema", schema: OUTPUT_SCHEMA },
      },
      system: SYSTEM_PROMPT,
      messages: [{ role: "user", content }],
    });
  } catch (err) {
    if (err instanceof Anthropic.RateLimitError)
      throw new NewsGenerationError(
        "Muitas gerações seguidas. Aguarde um minuto e tente de novo.",
      );
    if (err instanceof Anthropic.AuthenticationError)
      throw new NewsGenerationError("Chave da API do Claude inválida no servidor.");
    if (err instanceof Anthropic.BadRequestError) {
      console.error("Claude: requisição inválida:", err.message);
      throw new NewsGenerationError(
        "Não foi possível gerar a notícia com esse conteúdo. Tente com menos fotos.",
      );
    }
    if (err instanceof Anthropic.APIError) {
      console.error(`Claude: erro ${err.status}:`, err.message);
      throw new NewsGenerationError(
        "O serviço do Claude está indisponível agora. Tente novamente.",
      );
    }
    console.error("Claude: falha na chamada:", err);
    throw new NewsGenerationError(
      "Não foi possível falar com o Claude. Verifique a configuração do servidor.",
    );
  }

  if (response.stop_reason === "refusal")
    throw new NewsGenerationError(
      "O Claude não gerou o texto para esse contexto. Escreva a notícia manualmente.",
    );
  if (response.stop_reason === "max_tokens")
    throw new NewsGenerationError("O texto gerado ficou longo demais. Resuma o contexto.");

  const text = response.content
    .filter((b) => b.type === "text")
    .map((b) => b.text)
    .join("");
  try {
    return JSON.parse(text);
  } catch {
    console.error("Claude: resposta fora do formato:", text.slice(0, 500));
    throw new NewsGenerationError("Resposta inesperada do Claude. Tente novamente.");
  }
}
