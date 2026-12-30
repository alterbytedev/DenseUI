"use client";
import { useId, useState, type FormEvent } from "react";
import { cx } from "./cx";
import { useText } from "./locale";

export type Question = {
  name: string;
  prompt: string;
  description?: string;
  /** Leave out for a free text answer. */
  choices?: { value: string; label: string; description?: string }[];
  /** More than one choice may be picked. */
  multiple?: boolean;
  /** Can be left empty with Skip. */
  optional?: boolean;
};

export type Answers = Record<string, string[]>;

export type QuestionnaireProps = {
  label: string;
  questions: Question[];
  onSubmit: (answers: Answers) => void;
  className?: string;
};

/** Questions one at a time, with progress, back and skip. A free text answer is an array with one string. */
export function Questionnaire({ label, questions, onSubmit, className }: QuestionnaireProps) {
  const { t } = useText();
  const id = useId();
  const [at, setAt] = useState(0);
  const [answers, setAnswers] = useState<Answers>({});
  const [error, setError] = useState("");
  const q = questions[at]!;
  const chosen = answers[q.name] ?? [];
  const last = at === questions.length - 1;
  const answer = (values: string[]) => { setAnswers({ ...answers, [q.name]: values }); setError(""); };
  const forward = (all: Answers) => (last ? onSubmit(all) : setAt(at + 1));
  const next = (e: FormEvent) => {
    e.preventDefault();
    if (!q.optional && !chosen.join("").trim()) return setError(t(q.choices ? "Pick an answer." : "Write an answer."));
    forward(answers);
  };
  return (
    <form aria-label={label} className={cx("ab-frame ab-ask", className)} onSubmit={next} noValidate>
      <div className="ab-frame-head"><h2>{label}</h2><small aria-live="polite">{t("Question {n} of {total}", { n: at + 1, total: questions.length })}</small></div>
      <fieldset key={q.name} aria-describedby={error ? `${id}-error` : undefined}>
        <legend>{q.prompt}</legend>
        {q.description ? <p className="ab-hint">{q.description}</p> : null}
        {q.choices ? q.choices.map((c) => (
          <label key={c.value} className="ab-check">
            <input type={q.multiple ? "checkbox" : "radio"} name={`${id}-${q.name}`} checked={chosen.includes(c.value)}
              onChange={(e) => answer(!q.multiple ? [c.value] : e.target.checked ? [...chosen, c.value] : chosen.filter((v) => v !== c.value))} />
            <span>{c.label}{c.description ? <small> {c.description}</small> : null}</span>
          </label>
        )) : <textarea className="ab-input ab-textarea" aria-label={q.prompt} value={chosen[0] ?? ""} onChange={(e) => answer([e.target.value])} />}
        <p id={`${id}-error`} role="alert" className="ab-error">{error}</p>
      </fieldset>
      <div className="ab-overlay-foot">
        <button type="button" className="ab-btn" disabled={at === 0} onClick={() => { setAt(at - 1); setError(""); }}>{t("Back")}</button>
        {q.optional ? <button type="button" className="ab-btn" data-variant="ghost" onClick={() => { const rest = { ...answers }; delete rest[q.name]; setAnswers(rest); setError(""); forward(rest); }}>{t("Skip")}</button> : null}
        <button type="submit" className="ab-btn" data-variant="primary">{t(last ? "Send" : "Next")}</button>
      </div>
    </form>
  );
}
