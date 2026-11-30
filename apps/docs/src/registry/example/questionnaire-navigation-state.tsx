import type { QuestionnaireItemStatus } from "@ptzburn/shadcn-solid/questionnaire";
import {
  Questionnaire,
  QuestionnaireActions,
  QuestionnaireChoice,
  QuestionnaireChoices,
  QuestionnaireDescription,
  QuestionnaireError,
  QuestionnaireItem,
  QuestionnaireNext,
  QuestionnairePrevious,
  QuestionnaireProgress,
  QuestionnaireSubmit,
  QuestionnaireTitle,
} from "~/registry/ui/questionnaire.tsx";
import { toast } from "~/registry/ui/toast.tsx";
import { createSignal } from "solid-js";

const items = [
  { name: "permission", required: true },
  { name: "verification", required: true },
];

type ItemName = "permission" | "verification";

export default function QuestionnaireNavigationState() {
  const [item, setItem] = createSignal<ItemName>("permission");
  const [statuses, setStatuses] = createSignal<Record<ItemName, QuestionnaireItemStatus>>({
    permission: "unanswered",
    verification: "unanswered",
  });
  const unanswered = () => statuses()[item()] === "unanswered";

  function setStatus(name: ItemName, status: QuestionnaireItemStatus) {
    setStatuses((current) => ({ ...current, [name]: status }));
  }

  function handleSubmit(event: SubmitEvent & { currentTarget: HTMLFormElement }) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    const answer = (name: string) =>
      formData
        .getAll(name)
        .filter((value) => typeof value === "string")
        .join(", ");

    toast.add({
      title: "Permissions saved",
      description: `Permission: ${answer("permission") || "None"} · Verification: ${answer("verification") || "None"}`,
    });
  }

  return (
    <Questionnaire
      class="mx-auto max-w-md"
      item={item()}
      items={items}
      onItemChange={(nextItem) => {
        setItem(nextItem as ItemName);
      }}
      onSubmit={handleSubmit}
    >
      <QuestionnaireProgress />

      <QuestionnaireItem
        name="permission"
        required
        onStatusChange={(status) => {
          setStatus("permission", status);
        }}
      >
        <QuestionnaireTitle>What may the agent modify?</QuestionnaireTitle>
        <QuestionnaireDescription>
          Next is intentionally disabled until an answer is selected.
        </QuestionnaireDescription>
        <QuestionnaireChoices>
          <QuestionnaireChoice value="files">Project files</QuestionnaireChoice>
          <QuestionnaireChoice value="tests">Project files and tests</QuestionnaireChoice>
          <QuestionnaireChoice value="config">Files, tests, and configuration</QuestionnaireChoice>
        </QuestionnaireChoices>
        <QuestionnaireError />
      </QuestionnaireItem>

      <QuestionnaireItem
        name="verification"
        required
        onStatusChange={(status) => {
          setStatus("verification", status);
        }}
      >
        <QuestionnaireTitle>What must pass before completion?</QuestionnaireTitle>
        <QuestionnaireChoices>
          <QuestionnaireChoice value="tests">Tests</QuestionnaireChoice>
          <QuestionnaireChoice value="types">Tests and types</QuestionnaireChoice>
          <QuestionnaireChoice value="all">Tests, types, and visual QA</QuestionnaireChoice>
        </QuestionnaireChoices>
        <QuestionnaireError />
      </QuestionnaireItem>

      <QuestionnaireActions>
        <QuestionnairePrevious />
        <QuestionnaireNext
          class="data-[status=unanswered]:opacity-50"
          disabled={unanswered()}
          variant="secondary"
        >
          Next
        </QuestionnaireNext>
        <QuestionnaireSubmit disabled={unanswered()}>Save permissions</QuestionnaireSubmit>
      </QuestionnaireActions>
    </Questionnaire>
  );
}
