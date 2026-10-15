import { LIKERT_OPTIONS } from "@/lib/formOptions";

// Escala divergente: vermelho (discorda) → cinza (neutro) → verde (concorda).
// "Não sei opinar" fica fora da escala, em tom bem claro.
const LIKERT_COLORS = {
  discordo: "#b6403a",
  discordo_em_partes: "#e39a8f",
  indiferente: "#b8b8b8",
  concordo_em_partes: "#8cc5b8",
  concordo: "#1f8a70",
  nao_sei_opinar: "#e6e1d6",
};

// Preenchimentos escuros o bastante para texto branco.
const DARK_FILLS = new Set(["discordo", "concordo"]);

function formatDate(date) {
  return new Date(date).toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

function respondentLabel(response) {
  if (!response.name && !response.cim) return "Anônimo";
  return [response.name, response.cim && `CIM ${response.cim}`]
    .filter(Boolean)
    .join(" · ");
}

function summarizeLikert(question, responses) {
  const counts = Object.fromEntries(LIKERT_OPTIONS.map((o) => [o.value, 0]));
  const comments = [];

  for (const response of responses) {
    const answer = response.answers?.[question.id];
    if (!answer?.value || !(answer.value in counts)) continue;
    counts[answer.value] += 1;
    if (answer.comment) comments.push({ response, text: answer.comment, value: answer.value });
  }

  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  const withOpinion = total - counts.nao_sei_opinar;
  const agree = counts.concordo + counts.concordo_em_partes;
  const agreement = withOpinion > 0 ? Math.round((agree / withOpinion) * 100) : null;

  return { counts, total, agreement, comments };
}

function percent(value, total) {
  return total > 0 ? Math.round((value / total) * 100) : 0;
}

function Comments({ comments }) {
  if (comments.length === 0) return null;
  return (
    <details className="mt-4 group">
      <summary className="cursor-pointer text-sm text-gray-500 hover:text-primary select-none">
        {comments.length} {comments.length === 1 ? "comentário" : "comentários"}
      </summary>
      <ul className="mt-3 space-y-3">
        {comments.map(({ response, text, value }) => (
          <li key={response.id} className="border-l-2 border-gold/40 pl-3">
            <p className="text-sm text-gray-700 whitespace-pre-line">{text}</p>
            <p className="text-xs text-gray-400 mt-1">
              {respondentLabel(response)} · {formatDate(response.created_at)}
              {value && ` · ${LIKERT_OPTIONS.find((o) => o.value === value)?.label}`}
            </p>
          </li>
        ))}
      </ul>
    </details>
  );
}

function LikertResult({ question, number, responses }) {
  const { counts, total, agreement, comments } = summarizeLikert(question, responses);

  return (
    <div className="rounded-xl border border-gray-200 p-5">
      <div className="flex items-start justify-between gap-4 mb-4">
        <p className="font-semibold text-primary">
          <span className="text-gold mr-2">{number}.</span>
          {question.text}
        </p>
        {agreement !== null && (
          <div className="text-right shrink-0">
            <p className="text-2xl font-bold text-primary leading-none">{agreement}%</p>
            <p className="text-[11px] text-gray-400 mt-1">concordância</p>
          </div>
        )}
      </div>

      {total === 0 ? (
        <p className="text-sm text-gray-400">Sem respostas.</p>
      ) : (
        <>
          <div className="flex h-7 rounded-md overflow-hidden" role="img" aria-label="Distribuição das respostas">
            {LIKERT_OPTIONS.map((option) => {
              const value = counts[option.value];
              if (value === 0) return null;
              const pct = percent(value, total);
              return (
                <div
                  key={option.value}
                  title={`${option.label}: ${value} (${pct}%)`}
                  className="h-full flex items-center justify-center text-[11px] font-semibold"
                  style={{
                    width: `${(value / total) * 100}%`,
                    backgroundColor: LIKERT_COLORS[option.value],
                    color: DARK_FILLS.has(option.value) ? "#fff" : "#1a2744",
                  }}
                >
                  {pct >= 8 && `${pct}%`}
                </div>
              );
            })}
          </div>

          <ul className="mt-3 grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-1">
            {LIKERT_OPTIONS.map((option) => (
              <li key={option.value} className="flex items-center gap-2 text-xs text-gray-600">
                <span
                  className="w-2.5 h-2.5 rounded-sm shrink-0"
                  style={{ backgroundColor: LIKERT_COLORS[option.value] }}
                />
                {option.label}
                <span className="ml-auto tabular-nums text-gray-400">
                  {counts[option.value]} ({percent(counts[option.value], total)}%)
                </span>
              </li>
            ))}
          </ul>
        </>
      )}

      <Comments comments={comments} />
    </div>
  );
}

function TextResult({ question, number, responses }) {
  const answers = responses
    .map((response) => ({ response, text: response.answers?.[question.id]?.value }))
    .filter((a) => a.text);

  return (
    <div className="rounded-xl border border-gray-200 p-5">
      <p className="font-semibold text-primary mb-1">
        <span className="text-gold mr-2">{number}.</span>
        {question.text}
      </p>
      <p className="text-xs text-gray-400 mb-4">
        {answers.length} {answers.length === 1 ? "resposta" : "respostas"}
      </p>
      {answers.length > 0 && (
        <ul className="space-y-3 max-h-[480px] overflow-y-auto pr-2">
          {answers.map(({ response, text }) => (
            <li key={response.id} className="border-l-2 border-gold/40 pl-3">
              <p className="text-sm text-gray-700 whitespace-pre-line">{text}</p>
              <p className="text-xs text-gray-400 mt-1">
                {respondentLabel(response)} · {formatDate(response.created_at)}
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function StatTile({ label, value }) {
  return (
    <div className="rounded-xl border border-gray-200 p-4">
      <p className="text-xs text-gray-400 uppercase tracking-wide">{label}</p>
      <p className="text-2xl font-bold text-primary mt-1">{value}</p>
    </div>
  );
}

export default function FormResults({ form, responses }) {
  const identified = responses.filter((r) => r.name || r.cim).length;
  const lastResponse = responses[0]?.created_at;

  const sections = [];
  for (const question of form.questions) {
    const last = sections[sections.length - 1];
    if (last && last.title === question.section) last.questions.push(question);
    else sections.push({ title: question.section, questions: [question] });
  }

  let number = 0;

  return (
    <div className="space-y-10">
      <div>
        <h2 className="font-serif text-2xl font-bold text-primary">{form.name}</h2>
        <p className="text-sm text-gray-500 mt-1">
          {form.is_active ? "Pesquisa ativa" : "Pesquisa encerrada"} · criada em{" "}
          {formatDate(form.created_at)}
        </p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        <StatTile label="Respostas" value={responses.length} />
        <StatTile label="Identificadas" value={identified} />
        <StatTile label="Última resposta" value={lastResponse ? formatDate(lastResponse) : "—"} />
      </div>

      <p className="text-xs text-gray-400 -mt-6">
        Concordância = (concordo + concordo em partes) ÷ respostas com opinião, sem contar
        “Não sei opinar”.
      </p>

      {sections.map((section) => (
        <div key={section.title}>
          <p className="text-gold text-sm font-semibold uppercase tracking-[0.2em] mb-4">
            {section.title}
          </p>
          <div className="space-y-4">
            {section.questions.map((question) => {
              number += 1;
              return question.type === "likert" ? (
                <LikertResult key={question.id} question={question} number={number} responses={responses} />
              ) : (
                <TextResult key={question.id} question={question} number={number} responses={responses} />
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
