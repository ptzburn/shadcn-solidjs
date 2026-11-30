import { Button } from "~/registry/ui/button.tsx";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "~/registry/ui/dialog.tsx";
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
  { name: "scope", required: true },
  { name: "tests", required: true },
];

export default function QuestionnaireDialog() {
  const [open, setOpen] = createSignal(false);

  function handleSubmit(event: SubmitEvent & { currentTarget: HTMLFormElement }) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    const answer = (name: string) =>
      formData
        .getAll(name)
        .filter((value) => typeof value === "string")
        .join(", ");

    setOpen(false);
    toast.add({
      title: "Clarification sent",
      description: `Scope: ${answer("scope") || "None"} · Verification: ${answer("tests") || "None"}`,
    });
  }

  return (
    <Dialog open={open()} onOpenChange={setOpen}>
      <DialogTrigger as={Button} variant="outline">
        Open clarification
      </DialogTrigger>
      <DialogContent>
        <Questionnaire defaultItem="scope" items={items} onSubmit={handleSubmit}>
          <QuestionnaireItem name="scope" required>
            <DialogHeader>
              <QuestionnaireProgress />
              <QuestionnaireTitle as={DialogTitle}>Which files are in scope?</QuestionnaireTitle>
              <QuestionnaireDescription as={DialogDescription}>
                Choose how broadly the agent can update the workspace.
              </QuestionnaireDescription>
            </DialogHeader>
            <QuestionnaireChoices>
              <QuestionnaireChoice value="component">Component only</QuestionnaireChoice>
              <QuestionnaireChoice value="feature">Complete feature directory</QuestionnaireChoice>
              <QuestionnaireChoice value="workspace">
                Any related workspace file
              </QuestionnaireChoice>
            </QuestionnaireChoices>
            <QuestionnaireError />
          </QuestionnaireItem>

          <QuestionnaireItem name="tests" required>
            <DialogHeader>
              <QuestionnaireProgress />
              <QuestionnaireTitle as={DialogTitle}>
                How much verification is needed?
              </QuestionnaireTitle>
              <QuestionnaireDescription as={DialogDescription}>
                Choose the checks the agent should run before handoff.
              </QuestionnaireDescription>
            </DialogHeader>
            <QuestionnaireChoices>
              <QuestionnaireChoice value="targeted">Targeted tests</QuestionnaireChoice>
              <QuestionnaireChoice value="package">Package tests</QuestionnaireChoice>
              <QuestionnaireChoice value="full">Full workspace verification</QuestionnaireChoice>
            </QuestionnaireChoices>
            <QuestionnaireError />
          </QuestionnaireItem>

          <DialogFooter>
            <DialogClose as={Button} type="button" variant="outline">
              Cancel
            </DialogClose>
            <QuestionnaireActions>
              <QuestionnairePrevious />
              <QuestionnaireNext>Next</QuestionnaireNext>
              <QuestionnaireSubmit>Send answer</QuestionnaireSubmit>
            </QuestionnaireActions>
          </DialogFooter>
        </Questionnaire>
      </DialogContent>
    </Dialog>
  );
}
