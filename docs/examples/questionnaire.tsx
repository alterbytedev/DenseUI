"use client";

import { useState } from "react";
import { Questionnaire, type Answers, type Question } from "../../registry/alterbyte/questionnaire";

const QUESTIONS: Question[] = [
  { name: "env", prompt: "Where does it run?", choices: [{ value: "prod", label: "Production" }, { value: "test", label: "Testing" }] },
  { name: "symptom", prompt: "What do you see?", multiple: true, choices: [{ value: "slow", label: "Slow" }, { value: "errors", label: "Errors" }] },
  { name: "note", prompt: "Anything else?", optional: true },
];

export default function Example() {
  const [answers, setAnswers] = useState<Answers>();
  return (
    <div className="flex max-w-md flex-col gap-ab-gap">
      <Questionnaire label="Report a problem" questions={QUESTIONS} onSubmit={setAnswers} />
      <span role="status">{answers ? `Sent: ${JSON.stringify(answers)}` : ""}</span>
    </div>
  );
}
