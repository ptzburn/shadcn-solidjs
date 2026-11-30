import type { ComponentProps } from "@solidjs/web";
import {
  Questionnaire,
  QuestionnaireActions,
  QuestionnaireChoice,
  QuestionnaireChoices,
  QuestionnaireError,
  QuestionnaireItem,
  QuestionnaireNext,
  QuestionnairePrevious,
  QuestionnaireProgress,
  QuestionnaireSubmit,
  QuestionnaireTitle,
} from "~/registry/ui/questionnaire.tsx";
import { toast } from "~/registry/ui/toast.tsx";
import { omit, Repeat } from "solid-js";

const items = [
  { name: "scope", required: true },
  { name: "strategy", required: true },
  { name: "tests", required: true },
  { name: "delivery", required: true },
];

type ProgressProps = ComponentProps<"div"> & {
  "data-current"?: string;
  "data-total"?: string;
};

function CheckpointProgress(props: ProgressProps) {
  const others = omit(props, "children");
  const current = () => Number(props["data-current"] ?? 0);
  const total = () => Number(props["data-total"] ?? 0);

  return (
    <div {...others}>
      <div class="mb-2 flex gap-1.5" aria-hidden="true">
        <Repeat count={total()}>
          {(index) => (
            <span
              class={
                index < current()
                  ? "h-1.5 flex-1 rounded-full bg-primary"
                  : "h-1.5 flex-1 rounded-full bg-muted"
              }
            />
          )}
        </Repeat>
      </div>
      <span>
        Checkpoint {current()} of {total()}
      </span>
    </div>
  );
}

export default function QuestionnaireProgressExample() {
  function handleSubmit(event: SubmitEvent & { currentTarget: HTMLFormElement }) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    const answer = (name: string) =>
      formData
        .getAll(name)
        .filter((value) => typeof value === "string")
        .join(", ");

    toast.add({
      title: "Pull request plan ready",
      description: `Scope: ${answer("scope") || "None"} · Commits: ${answer("strategy") || "None"} · Tests: ${answer("tests") || "None"} · Delivery: ${answer("delivery") || "None"}`,
    });
  }

  return (
    <Questionnaire
      class="mx-auto max-w-md"
      defaultItem="scope"
      items={items}
      onSubmit={handleSubmit}
    >
      <QuestionnaireProgress class="w-full" as={CheckpointProgress} />

      <QuestionnaireItem name="scope" required>
        <QuestionnaireTitle>How large is the change?</QuestionnaireTitle>
        <QuestionnaireChoices>
          <QuestionnaireChoice value="small">Small patch</QuestionnaireChoice>
          <QuestionnaireChoice value="medium">Feature-sized change</QuestionnaireChoice>
          <QuestionnaireChoice value="large">Cross-package change</QuestionnaireChoice>
        </QuestionnaireChoices>
        <QuestionnaireError />
      </QuestionnaireItem>

      <QuestionnaireItem name="strategy" required>
        <QuestionnaireTitle>How should commits be organized?</QuestionnaireTitle>
        <QuestionnaireChoices>
          <QuestionnaireChoice value="single">Single commit</QuestionnaireChoice>
          <QuestionnaireChoice value="logical">Logical commits</QuestionnaireChoice>
          <QuestionnaireChoice value="squash">Squash before review</QuestionnaireChoice>
        </QuestionnaireChoices>
        <QuestionnaireError />
      </QuestionnaireItem>

      <QuestionnaireItem name="tests" required>
        <QuestionnaireTitle>Which tests should run?</QuestionnaireTitle>
        <QuestionnaireChoices>
          <QuestionnaireChoice value="targeted">Targeted tests</QuestionnaireChoice>
          <QuestionnaireChoice value="package">Package suite</QuestionnaireChoice>
          <QuestionnaireChoice value="workspace">Full workspace</QuestionnaireChoice>
        </QuestionnaireChoices>
        <QuestionnaireError />
      </QuestionnaireItem>

      <QuestionnaireItem name="delivery" required>
        <QuestionnaireTitle>How should the work be delivered?</QuestionnaireTitle>
        <QuestionnaireChoices>
          <QuestionnaireChoice value="patch">Patch only</QuestionnaireChoice>
          <QuestionnaireChoice value="commit">Committed locally</QuestionnaireChoice>
          <QuestionnaireChoice value="branch">Push a review branch</QuestionnaireChoice>
        </QuestionnaireChoices>
        <QuestionnaireError />
      </QuestionnaireItem>

      <QuestionnaireActions>
        <QuestionnairePrevious />
        <QuestionnaireNext>Next</QuestionnaireNext>
        <QuestionnaireSubmit>Finish plan</QuestionnaireSubmit>
      </QuestionnaireActions>
    </Questionnaire>
  );
}
