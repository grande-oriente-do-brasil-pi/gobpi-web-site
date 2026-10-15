"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { CheckCircle2, MessageSquarePlus, Send } from "lucide-react";
import { submitFormResponseAction } from "@/app/actions/forms";
import { LIKERT_OPTIONS, FORM_LIMITS } from "@/lib/formOptions";

function groupBySection(questions) {
  const sections = [];
  for (const question of questions) {
    const last = sections[sections.length - 1];
    if (last && last.title === question.section) last.questions.push(question);
    else sections.push({ title: question.section, questions: [question] });
  }
  return sections;
}

function LikertQuestion({ question, number, answer, invalid, onChange }) {
  const [showComment, setShowComment] = useState(!!answer.comment);

  return (
    <fieldset
      id={`q-${question.id}`}
      className={`bg-white rounded-xl border p-5 md:p-6 scroll-mt-28 ${
        invalid ? "border-red-400 ring-1 ring-red-300" : "border-gray-200"
      }`}
    >
      <legend className="sr-only">{question.text}</legend>
      <p className="font-semibold text-primary mb-4">
        <span className="text-gold mr-2">{number}.</span>
        {question.text}
      </p>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
        {LIKERT_OPTIONS.map((option) => {
          const selected = answer.value === option.value;
          return (
            <label
              key={option.value}
              className={`cursor-pointer text-center text-sm px-3 py-2.5 rounded-lg border transition-colors ${
                selected
                  ? "bg-primary text-white border-primary font-semibold"
                  : "border-gray-300 text-gray-700 hover:border-primary hover:bg-gray-50"
              }`}
            >
              <input
                type="radio"
                name={question.id}
                value={option.value}
                checked={selected}
                onChange={() => onChange({ ...answer, value: option.value })}
                className="sr-only"
              />
              {option.label}
            </label>
          );
        })}
      </div>

      {invalid && (
        <p className="text-sm text-red-600 mt-3">Escolha uma opção.</p>
      )}

      {showComment ? (
        <textarea
          value={answer.comment ?? ""}
          onChange={(e) => onChange({ ...answer, comment: e.target.value })}
          maxLength={FORM_LIMITS.comment}
          rows={3}
          placeholder="Comentário (opcional)"
          className="mt-4 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
        />
      ) : (
        <button
          type="button"
          onClick={() => setShowComment(true)}
          className="mt-4 inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-primary"
        >
          <MessageSquarePlus size={16} />
          Comentar
        </button>
      )}
    </fieldset>
  );
}

function TextQuestion({ question, number, answer, onChange }) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 md:p-6">
      <label htmlFor={`q-${question.id}`} className="block font-semibold text-primary mb-4">
        <span className="text-gold mr-2">{number}.</span>
        {question.text}
      </label>
      <textarea
        id={`q-${question.id}`}
        value={answer.value ?? ""}
        onChange={(e) => onChange({ value: e.target.value })}
        maxLength={FORM_LIMITS.text}
        rows={4}
        placeholder="Sua resposta (opcional)"
        className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
      />
    </div>
  );
}

export default function FeedbackForm({ form }) {
  const storageKey = `form_response_${form.id}`;
  const sections = useMemo(() => groupBySection(form.questions), [form]);

  const [answers, setAnswers] = useState({});
  const [identity, setIdentity] = useState({ name: "", cim: "" });
  const [website, setWebsite] = useState("");
  const [missing, setMissing] = useState(new Set());
  const [error, setError] = useState(null);
  const [submitted, setSubmitted] = useState(false);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    try {
      if (localStorage.getItem(storageKey)) setSubmitted(true);
    } catch {
      // localStorage indisponível — apenas não lembra o envio
    }
  }, [storageKey]);

  function updateAnswer(questionId, answer) {
    setAnswers((prev) => ({ ...prev, [questionId]: answer }));
    if (missing.has(questionId)) {
      setMissing((prev) => {
        const next = new Set(prev);
        next.delete(questionId);
        return next;
      });
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    setError(null);

    const unanswered = form.questions
      .filter((q) => q.type === "likert" && !answers[q.id]?.value)
      .map((q) => q.id);

    if (unanswered.length > 0) {
      setMissing(new Set(unanswered));
      setError("Responda todas as afirmações. Se preferir, marque “Não sei opinar”.");
      document
        .getElementById(`q-${unanswered[0]}`)
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }

    startTransition(async () => {
      const result = await submitFormResponseAction({
        formId: form.id,
        answers,
        name: identity.name,
        cim: identity.cim,
        website,
      });

      if (result?.error) {
        setError(result.error);
        if (result.field) setMissing(new Set([result.field]));
        return;
      }

      try {
        localStorage.setItem(storageKey, "1");
      } catch {
        // ignora
      }
      setSubmitted(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  if (submitted) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 p-10 text-center">
        <CheckCircle2 size={48} className="text-gold mx-auto mb-4" />
        <h2 className="font-serif text-2xl font-bold text-primary mb-2">
          Obrigado pela sua resposta!
        </h2>
        <p className="text-gray-600">
          Sua opinião vai nos ajudar a melhorar o site para todos os irmãos.
        </p>
      </div>
    );
  }

  let number = 0;

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-10">
      <div className="bg-white rounded-xl border border-gray-200 p-5 md:p-6">
        <h2 className="font-serif text-xl font-bold text-primary mb-1">
          Identificação (opcional)
        </h2>
        <p className="text-sm text-gray-600 mb-4">
          Você não precisa se identificar. Se preencher nome ou CIM, sua
          resposta deixa de ser anônima.
        </p>
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
              Nome
            </label>
            <input
              id="name"
              type="text"
              value={identity.name}
              onChange={(e) => setIdentity((p) => ({ ...p, name: e.target.value }))}
              maxLength={FORM_LIMITS.name}
              autoComplete="name"
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>
          <div>
            <label htmlFor="cim" className="block text-sm font-medium text-gray-700 mb-1">
              CIM
            </label>
            <input
              id="cim"
              type="text"
              inputMode="numeric"
              value={identity.cim}
              onChange={(e) => setIdentity((p) => ({ ...p, cim: e.target.value }))}
              maxLength={FORM_LIMITS.cim}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>
        </div>
      </div>

      {/* Honeypot: escondido de pessoas, preenchido por robôs */}
      <div aria-hidden="true" className="absolute -left-[9999px] w-px h-px overflow-hidden">
        <label htmlFor="website">Website</label>
        <input
          id="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
        />
      </div>

      {sections.map((section) => (
        <div key={section.title}>
          <p className="text-gold text-sm font-semibold uppercase tracking-[0.2em] mb-4">
            {section.title}
          </p>
          <div className="space-y-4">
            {section.questions.map((question) => {
              number += 1;
              const answer = answers[question.id] ?? {};
              return question.type === "likert" ? (
                <LikertQuestion
                  key={question.id}
                  question={question}
                  number={number}
                  answer={answer}
                  invalid={missing.has(question.id)}
                  onChange={(a) => updateAnswer(question.id, a)}
                />
              ) : (
                <TextQuestion
                  key={question.id}
                  question={question}
                  number={number}
                  answer={answer}
                  onChange={(a) => updateAnswer(question.id, a)}
                />
              );
            })}
          </div>
        </div>
      ))}

      {error && (
        <p role="alert" className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-4 py-3">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={isPending}
        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-primary text-white font-semibold px-8 py-3 rounded-lg hover:bg-primary-dark transition-colors disabled:opacity-60"
      >
        <Send size={18} />
        {isPending ? "Enviando..." : "Enviar respostas"}
      </button>
    </form>
  );
}
