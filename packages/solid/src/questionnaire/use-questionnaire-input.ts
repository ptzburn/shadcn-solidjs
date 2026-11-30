import type { JSX } from "@solidjs/web";
import { isServer } from "@solidjs/web";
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
import type { QuestionnaireInputProps, QuestionnaireInputState } from "./types.ts";
import { callEventHandler, getAnswerKeyShortcuts, hasInputValue, isAttributeSet } from "./utils.ts";

type UseQuestionnaireInputParameters = Pick<
  QuestionnaireInputProps,
  "defaultValue" | "disabled" | "onInput" | "type" | "value"
>;

type InputEvent = globalThis.InputEvent & { currentTarget: HTMLInputElement; target: Element };

function toInputValue(value: QuestionnaireInputProps["value"]) {
  return value === undefined || value === null ? "" : String(value);
}

// Takes the Input props object itself and reads it lazily, so every derived
// value stays reactive.
function useQuestionnaireInput(props: UseQuestionnaireInputParameters) {
  const item = useQuestionnaireItemContext("Questionnaire.Input");
  const answerId = createUniqueId();
  const [inputElement, setInputElement] = createSignal<HTMLInputElement | null>(null);
  const initialDefaultFilled = untrack(() => hasInputValue(props.defaultValue));
  const controlled = () => props.value !== undefined;
  const defaultFilled = createMemo(() => hasInputValue(props.defaultValue));
  const controlledFilled = createMemo(() => hasInputValue(props.value));
  const [uncontrolledFilled, setUncontrolledFilled] = createSignal(initialDefaultFilled);
  const disabled = () => item.disabled || isAttributeSet(props.disabled);
  const filled = () => (controlled() ? controlledFilled() : uncontrolledFilled());
  const selected = () => item.selectedAnswerIds.includes(answerId);

  onSettled(() => item.registerAnswerSelection(answerId, initialDefaultFilled));
  createEffect(defaultFilled, (nextDefaultFilled) =>
    item.setAnswerDefault(answerId, nextDefaultFilled),
  );

  createEffect(inputElement, (input) => {
    if (!input) {
      return;
    }

    return item.registerAnswerControl({
      get disabled() {
        return disabled();
      },
      element: input,
      id: answerId,
      type: "input",
    });
  });

  createEffect(
    () => ({
      controlled: controlled(),
      controlledFilled: controlledFilled(),
      controlledValue: props.value,
      defaultFilled: defaultFilled(),
      resetVersion: item.resetVersion,
    }),
    (current) => {
      if (current.controlled) {
        item.syncControlledAnswerSelection(answerId, current.controlledFilled);
        return;
      }

      if (current.resetVersion > 0) {
        setUncontrolledFilled(current.defaultFilled);
      }
    },
  );

  // Solid writes a `value` binding on every spread pass (and turns undefined
  // into ""), which would erase uncontrolled typing, so value and defaultValue
  // are applied to the element here instead of through props.
  function applyValue(input: HTMLInputElement, value: QuestionnaireInputProps["value"]) {
    const nextValue = toInputValue(value);

    input.defaultValue = nextValue;

    if (input.value !== nextValue) {
      input.value = nextValue;
    }
  }

  createEffect(
    () => ({
      controlled: controlled(),
      controlledValue: props.value,
      defaultValue: props.defaultValue,
      input: inputElement(),
    }),
    (current) => {
      if (!current.input) {
        return;
      }

      if (current.controlled) {
        applyValue(current.input, current.controlledValue);
        return;
      }

      current.input.defaultValue = toInputValue(current.defaultValue);
    },
  );

  function handleInput(event: InputEvent) {
    const input = event.currentTarget;

    callEventHandler(
      props.onInput as JSX.EventHandlerUnion<HTMLInputElement, globalThis.InputEvent> | undefined,
      event,
    );

    if (event.defaultPrevented) {
      return;
    }

    const nextFilled = input.value.trim().length > 0;

    if (controlled()) {
      // React reverts a controlled input to its value prop after a change the
      // consumer did not accept.
      onFlush(() => {
        if (untrack(controlled)) {
          const nextValue = toInputValue(untrack(() => props.value));

          if (input.value !== nextValue) {
            input.value = nextValue;
          }
        }
      });
      return;
    }

    setUncontrolledFilled(nextFilled);
    item.setAnswerSelectionFromInteraction(answerId, nextFilled);
  }

  const state: QuestionnaireInputState = {
    get disabled() {
      return disabled();
    },
    get filled() {
      return filled();
    },
    get invalid() {
      return item.invalid;
    },
  };
  const setInputRef = (element: HTMLInputElement) => {
    // Apply the initial value now so a client render does not flash empty.
    untrack(() => {
      if (controlled()) {
        applyValue(element, props.value);
      } else {
        element.defaultValue = toInputValue(props.defaultValue);
      }
    });
    setInputElement(element);
  };

  const inputProps = {
    get "aria-invalid"() {
      return item.invalid ? ("true" as const) : undefined;
    },
    get "aria-keyshortcuts"() {
      return getAnswerKeyShortcuts(null, !disabled() && filled() && selected());
    },
    get disabled() {
      return disabled();
    },
    get form() {
      return selected() ? undefined : "";
    },
    id: answerId,
    get name() {
      return selected() ? item.name : undefined;
    },
    onInput: handleInput,
    ref: setInputRef,
    get type() {
      return props.type ?? "text";
    },
  };

  // The server has no element to apply the value to, so it renders the
  // attribute instead.
  if (isServer) {
    Object.defineProperty(inputProps, "value", {
      enumerable: true,
      get: () => toInputValue(controlled() ? props.value : props.defaultValue),
    });
  }

  return {
    inputProps: inputProps as typeof inputProps & { value?: string },
    state,
  };
}

export { useQuestionnaireInput };
