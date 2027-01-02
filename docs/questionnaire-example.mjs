export const questionnaireExample = `import { useState } from "react";
import { QuestionnaireSurvey } from "@tverderesi/tessellate/questionnaire";
import "@tverderesi/tessellate/styles/questionnaire.css";

const questions = [
  { name: "direction", title: "What should we build?", required: true,
    choices: [{ value: "layout", label: "Layout" }, { value: "controls", label: "Controls" }] },
  { name: "notes", title: "Anything to add?", input: { label: "Notes", placeholder: "Optional notes" } },
];

export function Example() {
  const [result, setResult] = useState("");
  return <div style={{ maxWidth: 480 }}>
    <QuestionnaireSurvey questions={questions} shortcuts="numbers"
      onSubmit={event => {
        event.preventDefault();
        const answers = new FormData(event.currentTarget);
        setResult(JSON.stringify([...answers.entries()]));
      }} />
    <p role="status">{result}</p>
  </div>;
}`;
