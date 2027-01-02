// Adapted from shadcn/ui Base Nova, 9e3d25c63d68a5ea920675164d574a1a7b495029.
// Upstream MIT notice: styles/shadcn-upstream-LICENSE.md.
"use client";

import * as React from "react";
import { Questionnaire as Primitive, type QuestionnaireInputType, type QuestionnaireItemDefinition } from "@shadcn/react/questionnaire";
import { Check } from "lucide-react";
import { buttonVariants, type Button } from "./button.js";
import { cn } from "./utils.js";

function Questionnaire({ className, ...props }: React.ComponentProps<typeof Primitive.Root>) {
  return <Primitive.Root {...props} data-slot="questionnaire" className={cn("ds-questionnaire", className)} />;
}
function QuestionnaireProgress({ className, ...props }: React.ComponentProps<typeof Primitive.Progress>) {
  return <Primitive.Progress {...props} data-slot="questionnaire-progress" className={cn("ds-questionnaire-progress", className)} />;
}
function QuestionnaireItem({ className, ...props }: React.ComponentProps<typeof Primitive.Item>) {
  return <Primitive.Item {...props} data-slot="questionnaire-item" className={cn("ds-questionnaire-item", className)} />;
}
function QuestionnaireTitle({ className, ...props }: React.ComponentProps<typeof Primitive.Title>) {
  return <Primitive.Title {...props} data-slot="questionnaire-title" className={cn("ds-questionnaire-title", className)} />;
}
function QuestionnaireDescription({ className, ...props }: React.ComponentProps<typeof Primitive.Description>) {
  return <Primitive.Description {...props} data-slot="questionnaire-description" className={cn("ds-questionnaire-description", className)} />;
}
function QuestionnaireChoices({ className, ...props }: React.ComponentProps<typeof Primitive.Choices>) {
  return <Primitive.Choices {...props} data-slot="questionnaire-choices" className={cn("ds-questionnaire-choices", className)} />;
}
function QuestionnaireChoice({ className, children, ...props }: React.ComponentProps<typeof Primitive.Choice>) {
  return <Primitive.Choice {...props} data-slot="questionnaire-choice" className={cn("ds-questionnaire-choice", className)}>
    <Primitive.ChoiceInput data-slot="questionnaire-choice-input" className="ds-questionnaire-choice-input" />
    <span aria-hidden="true" className="ds-questionnaire-choice-indicator" data-slot="questionnaire-choice-indicator">
      <span className="ds-questionnaire-choice-dot" />
      <Check className="ds-questionnaire-choice-check" />
    </span>
    <Primitive.ChoiceLabel className="ds-questionnaire-choice-label" data-slot="questionnaire-choice-label">{children}</Primitive.ChoiceLabel>
    <Primitive.ChoiceShortcut data-slot="questionnaire-choice-shortcut" className="ds-questionnaire-choice-shortcut" />
  </Primitive.Choice>;
}
function QuestionnaireChoiceDescription({ className, ...props }: React.ComponentProps<"span">) {
  return <span {...props} data-slot="questionnaire-choice-description" className={cn("ds-questionnaire-choice-description", className)} />;
}
function QuestionnaireInput({ className, ...props }: React.ComponentProps<typeof Primitive.Input>) {
  return <Primitive.Input {...props} data-slot="questionnaire-input" className={cn("ds-questionnaire-input", className)} />;
}
function QuestionnaireError({ className, ...props }: React.ComponentProps<typeof Primitive.Error>) {
  return <Primitive.Error {...props} data-slot="questionnaire-error" className={cn("ds-questionnaire-error", className)} />;
}
function QuestionnaireActions({ className, ...props }: React.ComponentProps<"div">) {
  return <div {...props} data-slot="questionnaire-actions" className={cn("ds-questionnaire-actions", className)} />;
}

type ButtonAppearance = Pick<React.ComponentProps<typeof Button>, "intent" | "size">;
function navigationClass(intent: ButtonAppearance["intent"], size: ButtonAppearance["size"], className?: string) {
  return cn(buttonVariants({ intent, size }), "ds-questionnaire-navigation", className);
}
function QuestionnairePrevious({ className, children, intent="outline", size="default", ...props }: React.ComponentProps<typeof Primitive.Previous> & ButtonAppearance) {
  return <Primitive.Previous {...props} data-slot="questionnaire-previous" data-intent={intent} data-size={size}
    className={navigationClass(intent,size,className)}>{children ?? "Previous"}</Primitive.Previous>;
}
function QuestionnaireSkip({ className, children, intent="outline", size="default", ...props }: React.ComponentProps<typeof Primitive.Skip> & ButtonAppearance) {
  return <Primitive.Skip {...props} data-slot="questionnaire-skip" data-intent={intent} data-size={size}
    className={navigationClass(intent,size,className)}>{children ?? "Skip"}</Primitive.Skip>;
}
function QuestionnaireNext({ className, children, intent="default", size="default", ...props }: React.ComponentProps<typeof Primitive.Next> & ButtonAppearance) {
  return <Primitive.Next {...props} data-slot="questionnaire-next" data-intent={intent} data-size={size}
    className={navigationClass(intent,size,className)}>{children ?? "Next"}</Primitive.Next>;
}
function QuestionnaireSubmit({ className, children, intent="default", size="default", ...props }: React.ComponentProps<typeof Primitive.Submit> & ButtonAppearance) {
  return <Primitive.Submit {...props} data-slot="questionnaire-submit" data-intent={intent} data-size={size}
    className={navigationClass(intent,size,className)}>{children ?? "Submit"}</Primitive.Submit>;
}

export type QuestionnaireQuestion = Omit<QuestionnaireItemDefinition,"choices"> & {
  title: React.ReactNode;
  description?: React.ReactNode;
  multiple?: boolean;
  choices?: readonly {value:string; label:React.ReactNode; description?:React.ReactNode; disabled?:boolean}[];
  input?: {label:string; placeholder?:string; type?:QuestionnaireInputType};
  errorText?: React.ReactNode;
};
export type QuestionnaireSurveyProps = Omit<React.ComponentProps<typeof Questionnaire>, "children" | "items"> & {
  questions: readonly QuestionnaireQuestion[];
  labels?: {previous?:React.ReactNode; next?:React.ReactNode; skip?:React.ReactNode; submit?:React.ReactNode; empty?:React.ReactNode};
};

/** Optional declarative composition over the official state machine. The
 * enclosing app owns submission, persistence, branching and cancellation. */
function QuestionnaireSurvey({ questions, labels, ...props }: QuestionnaireSurveyProps) {
  if (!questions.length) return <p role="status">{labels?.empty ?? "No questions."}</p>;
  return <Questionnaire {...props} items={questions}>
    <QuestionnaireProgress />
    {questions.map(question => <QuestionnaireItem key={question.name} name={question.name}
      required={question.required} multiple={question.multiple} disabled={question.disabled}>
      <QuestionnaireTitle>{question.title}</QuestionnaireTitle>
      {question.description != null && <QuestionnaireDescription>{question.description}</QuestionnaireDescription>}
      <QuestionnaireChoices>
        {question.choices?.map(choice => <QuestionnaireChoice key={choice.value} value={choice.value} disabled={choice.disabled}>
          <span>{choice.label}</span>
          {choice.description != null && <QuestionnaireChoiceDescription>{choice.description}</QuestionnaireChoiceDescription>}
        </QuestionnaireChoice>)}
        {question.input && <QuestionnaireInput aria-label={question.input.label} type={question.input.type}
          placeholder={question.input.placeholder} />}
      </QuestionnaireChoices>
      <QuestionnaireError>{question.errorText}</QuestionnaireError>
    </QuestionnaireItem>)}
    <QuestionnaireActions>
      <QuestionnairePrevious>{labels?.previous}</QuestionnairePrevious>
      <QuestionnaireSkip>{labels?.skip}</QuestionnaireSkip>
      <QuestionnaireNext>{labels?.next}</QuestionnaireNext>
      <QuestionnaireSubmit>{labels?.submit}</QuestionnaireSubmit>
    </QuestionnaireActions>
  </Questionnaire>;
}

export { Questionnaire, QuestionnaireProgress, QuestionnaireItem, QuestionnaireTitle, QuestionnaireDescription,
  QuestionnaireChoices, QuestionnaireChoice, QuestionnaireChoiceDescription, QuestionnaireInput, QuestionnaireError,
  QuestionnaireActions, QuestionnairePrevious, QuestionnaireSkip, QuestionnaireNext, QuestionnaireSubmit, QuestionnaireSurvey };
export type { QuestionnaireChoiceDefinition, QuestionnaireInputType, QuestionnaireItemDefinition, QuestionnaireItemStatus,
  QuestionnaireShortcutMode } from "@shadcn/react/questionnaire";
