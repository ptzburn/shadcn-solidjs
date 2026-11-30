import {
  createEffect,
  createMemo,
  createSignal,
  createUniqueId,
  onFlush,
  onSettled,
  untrack,
} from "solid-js";

import { useQuestionnaireItemContext } from "./context.ts";
import type {
  QuestionnaireChoiceInputElementProps,
  QuestionnaireChoiceProps,
  QuestionnaireChoiceState,
} from "./types.ts";
import { callEventHandler, getAnswerKeyShortcuts } from "./utils.ts";

type UseQuestionnaireChoiceParameters = Pick<
  QuestionnaireChoiceProps,
  "checked" | "defaultChecked" | "disabled" | "onChange" | "value"
>;

type ChangeEvent = Event & { currentTarget: HTMLInputElement; target: Element };

// Takes the Choice props object itself and reads it lazily, so every derived
// value stays reactive.
function useQuestionnaireChoice(props: UseQuestionnaireChoiceParameters) {
  const item = useQuestionnaireItemContext("Questionnaire.Choice");
  const answerId = createUniqueId();
  const [inputElement, setInputElement] = createSignal<HTMLInputElement | null>(null);
  const initialDefaultChecked = untrack(() => props.defaultChecked ?? false);
  const controlledChecked = () => props.checked;
  const controlled = () => props.checked !== undefined;
  const defaultChecked = () => props.defaultChecked ?? false;
  const choiceDisabled = () => props.disabled ?? false;
  const disabled = () => item.disabled || choiceDisabled();
  const selected = () => item.selectedAnswerIds.includes(answerId);
  const checked = createMemo(() =>
    controlled() ? (item.status === "skipped" ? false : Boolean(controlledChecked())) : selected(),
  );
  const type = () => (item.multiple ? "checkbox" : "radio");
  const shortcut = createMemo(
    () =>
      item.shortcutByChoiceValue?.get(props.value) ?? item.shortcutByAnswerId.get(answerId) ?? null,
  );

  onSettled(() => item.registerAnswerSelection(answerId, initialDefaultChecked));
  createEffect(defaultChecked, (nextDefaultChecked) =>
    item.setAnswerDefault(answerId, nextDefaultChecked),
  );

  createEffect(inputElement, (element) => {
    if (!element) {
      return;
    }

    return item.registerAnswerControl({
      get disabled() {
        return disabled();
      },
      element,
      id: answerId,
      get ownDisabled() {
        return choiceDisabled();
      },
      type: "choice",
      get value() {
        return props.value;
      },
    });
  });

  createEffect(
    () => ({
      controlled: controlled(),
      controlledChecked: controlledChecked(),
      resetVersion: item.resetVersion,
    }),
    ({ controlled: isControlled, controlledChecked: nextChecked }) => {
      if (isControlled) {
        item.syncControlledAnswerSelection(answerId, Boolean(nextChecked));
      }
    },
  );

  createEffect(
    () => ({
      checked: checked(),
      controlled: controlled(),
      controlledChecked: controlledChecked(),
      defaultChecked: defaultChecked(),
      inputElement: inputElement(),
      resetVersion: item.resetVersion,
    }),
    (current) => {
      if (!current.inputElement) {
        return;
      }

      // Keep the native reset target aligned with Questionnaire's owned default,
      // including controlled choices whose checked prop remains authoritative.
      current.inputElement.defaultChecked = current.controlled
        ? Boolean(current.controlledChecked)
        : current.defaultChecked;

      if (current.resetVersion > 0) {
        current.inputElement.checked = current.checked;
      }
    },
  );

  // The checked binding only writes when this choice's state changes; a radio
  // group or a type switch can change the DOM behind it, so re-assert the
  // state whenever the item's selection changes, the way React restores every
  // controlled radio in a group.
  createEffect(
    () => ({
      checked: checked(),
      element: inputElement(),
      selectedAnswerIds: item.selectedAnswerIds,
      type: type(),
    }),
    ({ checked: isChecked, element }) => {
      if (element && element.checked !== isChecked) {
        element.checked = isChecked;
      }
    },
  );

  function handleChange(event: ChangeEvent) {
    const element = event.currentTarget;

    // The input is controlled by the selection state: once the change has
    // been applied, put back whatever the state settled on (React reverts a
    // rejected controlled change the same way).
    onFlush(() => {
      const isChecked = untrack(checked);

      if (element.checked !== isChecked) {
        element.checked = isChecked;
      }
    });

    callEventHandler(props.onChange, event);

    if (event.defaultPrevented) {
      return;
    }

    if (!controlled()) {
      item.setAnswerSelectionFromInteraction(answerId, element.checked);
      return;
    }

    if (item.status === "skipped" && controlledChecked() === element.checked) {
      item.setAnswerSelectionFromInteraction(answerId, Boolean(controlledChecked()));
    }
  }

  const state: QuestionnaireChoiceState = {
    get checked() {
      return checked();
    },
    get disabled() {
      return disabled();
    },
    get invalid() {
      return item.invalid;
    },
    get shortcut() {
      return shortcut();
    },
    get type() {
      return type();
    },
  };
  const inputProps: QuestionnaireChoiceInputElementProps = {
    ref: setInputElement,
    get "aria-invalid"() {
      return item.invalid ? ("true" as const) : undefined;
    },
    get "aria-keyshortcuts"() {
      return getAnswerKeyShortcuts(shortcut(), !disabled() && checked());
    },
    get checked() {
      return checked();
    },
    get disabled() {
      return disabled();
    },
    id: answerId,
    get name() {
      return item.status === "skipped" ? undefined : item.name;
    },
    onChange: handleChange,
    get required() {
      return item.required && !item.multiple && !item.hasInputAnswer;
    },
    get type() {
      return type();
    },
    get value() {
      return props.value;
    },
  };

  // React calls a ref with null when the element unmounts; Solid does not, so
  // Questionnaire.ChoiceInput releases its element explicitly.
  function detachInput(element: HTMLInputElement | undefined) {
    if (element && untrack(inputElement) === element) {
      setInputElement(null);
    }
  }

  return {
    detachInput,
    inputProps,
    state,
  };
}

export { useQuestionnaireChoice };
