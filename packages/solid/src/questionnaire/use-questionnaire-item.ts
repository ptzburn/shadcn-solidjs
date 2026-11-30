import { createEffect, createMemo, createSignal, onSettled, untrack } from "solid-js";

import { getShortcutByChoiceValue } from "./collection.ts";
import { useQuestionnaireContext } from "./context.ts";
import type {
  AnswerControlRegistration,
  ItemRegistration,
  QuestionnaireItemContextValue,
  QuestionnaireItemProps,
  QuestionnaireItemState,
  QuestionnaireItemStatus,
} from "./types.ts";
import {
  areArraysEqual,
  compareAnswerOrder,
  getShortcutKeys,
  isAnswerFilled,
  isAttributeSet,
  isEmptyNavigableInput,
  isRadioTarget,
  isTextEntryTarget,
} from "./utils.ts";

type UseQuestionnaireItemParameters = Pick<
  QuestionnaireItemProps,
  | "aria-describedby"
  | "aria-keyshortcuts"
  | "disabled"
  | "invalid"
  | "multiple"
  | "name"
  | "onStatusChange"
  | "required"
>;

// Takes the Item props object itself and reads it lazily, so every derived
// value stays reactive.
function useQuestionnaireItem(props: UseQuestionnaireItemParameters) {
  const disabled = () => isAttributeSet(props.disabled);
  const externallyInvalid = () => props.invalid ?? false;
  const multiple = () => props.multiple ?? false;
  const name = () => props.name;
  const required = () => props.required ?? false;
  const context = useQuestionnaireContext("Questionnaire.Item");
  let element: HTMLFieldSetElement | undefined;
  const [answerControlRegistrations, setAnswerControlRegistrations] = createSignal<
    AnswerControlRegistration[]
  >([]);
  const [validationAttempted, setValidationAttempted] = createSignal(false);
  const [selectedAnswerIds, setSelectedAnswerIds] = createSignal<string[]>([]);
  const [skipped, setSkipped] = createSignal(false);
  const [resetVersion, setResetVersion] = createSignal(0);
  const [descriptionIds, setDescriptionIds] = createSignal<string[]>([]);
  const [errorIds, setErrorIds] = createSignal<string[]>([]);
  let defaultSelectedAnswerIds: string[] = [];
  let previousMultiple = untrack(multiple);
  const active = createMemo(() => !disabled() && context.activeItemName === name());
  const answerControls = createMemo(
    () => {
      void context.domVersion;

      return [...answerControlRegistrations()].sort(compareAnswerOrder);
    },
    { equals: areArraysEqual },
  );
  const answers = createMemo(
    () => answerControls().filter((registration) => !registration.disabled),
    { equals: areArraysEqual },
  );
  const answered = createMemo(() =>
    answers().some((answer) => selectedAnswerIds().includes(answer.id)),
  );
  const status = createMemo<QuestionnaireItemStatus>(() =>
    skipped() ? "skipped" : answered() ? "answered" : "unanswered",
  );
  const intentionallySkipped = () => status() === "skipped" && !required();
  const valid = createMemo(
    () => disabled() || intentionallySkipped() || (!externallyInvalid() && status() === "answered"),
  );
  const invalid = createMemo(
    () =>
      !disabled() &&
      !intentionallySkipped() &&
      (externallyInvalid() || (validationAttempted() && !valid())),
  );
  const hasInputAnswer = createMemo(() => answers().some((answer) => answer.type === "input"));
  // Upstream's status ref starts at the first render's status, which is
  // always "unanswered" (no selection has registered yet).
  let previousStatus: QuestionnaireItemStatus = "unanswered";
  const itemDefinition = () => context.itemDefinitionByName?.get(name());
  const shortcutByChoiceValue = createMemo(() =>
    context.itemDefinitionByName
      ? getShortcutByChoiceValue(itemDefinition(), context.shortcuts)
      : null,
  );
  const shortcutByAnswerId = createMemo(() => {
    if (shortcutByChoiceValue()) {
      return new Map<string, string>();
    }

    const keys = getShortcutKeys(context.shortcuts);
    const shortcutAnswers = answers().filter((answer) => answer.type === "choice");

    return new Map(
      shortcutAnswers.slice(0, keys.length).map((answer, index) => [answer.id, keys[index]]),
    );
  });

  function registerAnswerControl(registration: AnswerControlRegistration) {
    setAnswerControlRegistrations((currentRegistrations) => [
      ...currentRegistrations.filter(
        (currentRegistration) =>
          currentRegistration.element !== registration.element &&
          currentRegistration.id !== registration.id,
      ),
      registration,
    ]);

    return () => {
      setAnswerControlRegistrations((currentRegistrations) =>
        currentRegistrations.filter((currentRegistration) => currentRegistration !== registration),
      );
    };
  }

  createEffect(status, (nextStatus) => {
    if (previousStatus === nextStatus) {
      return;
    }

    previousStatus = nextStatus;

    untrack(() => props.onStatusChange)?.(nextStatus);
  });

  // The selection helpers run from handlers and from effects' apply phase;
  // they act on the current values and must not subscribe to them.
  function updateAnswerSelected(answerId: string, selected: boolean) {
    const isMultiple = untrack(multiple);

    setSelectedAnswerIds((currentAnswerIds) => {
      if (!selected) {
        return currentAnswerIds.filter((currentAnswerId) => currentAnswerId !== answerId);
      }

      if (!isMultiple) {
        return [answerId];
      }

      return currentAnswerIds.includes(answerId)
        ? currentAnswerIds
        : [...currentAnswerIds, answerId];
    });
  }

  function setAnswerSelectionFromInteraction(answerId: string, selected: boolean) {
    setSkipped(false);
    updateAnswerSelected(answerId, selected);
  }

  function syncControlledAnswerSelection(answerId: string, selected: boolean) {
    if (selected) {
      setSkipped(false);
    }

    updateAnswerSelected(answerId, selected);
  }

  function registerAnswerSelection(answerId: string, defaultSelected: boolean) {
    if (defaultSelected) {
      defaultSelectedAnswerIds = [
        ...defaultSelectedAnswerIds.filter((currentAnswerId) => currentAnswerId !== answerId),
        answerId,
      ];

      const isMultiple = untrack(multiple);

      setSelectedAnswerIds((currentAnswerIds) => {
        if (!isMultiple) {
          return currentAnswerIds.length ? currentAnswerIds : [answerId];
        }

        return currentAnswerIds.includes(answerId)
          ? currentAnswerIds
          : [...currentAnswerIds, answerId];
      });
    }

    return () => {
      defaultSelectedAnswerIds = defaultSelectedAnswerIds.filter(
        (currentAnswerId) => currentAnswerId !== answerId,
      );
      setSelectedAnswerIds((currentAnswerIds) =>
        currentAnswerIds.filter((currentAnswerId) => currentAnswerId !== answerId),
      );
    };
  }

  function setAnswerDefault(answerId: string, defaultSelected: boolean) {
    if (defaultSelected) {
      defaultSelectedAnswerIds = defaultSelectedAnswerIds.includes(answerId)
        ? defaultSelectedAnswerIds
        : [...defaultSelectedAnswerIds, answerId];
      return;
    }

    defaultSelectedAnswerIds = defaultSelectedAnswerIds.filter(
      (currentAnswerId) => currentAnswerId !== answerId,
    );
  }

  function registerDescription(registeredDescriptionId: string) {
    setDescriptionIds((currentDescriptionIds) =>
      currentDescriptionIds.includes(registeredDescriptionId)
        ? currentDescriptionIds
        : [...currentDescriptionIds, registeredDescriptionId],
    );

    return () => {
      setDescriptionIds((currentDescriptionIds) =>
        currentDescriptionIds.filter(
          (currentDescriptionId) => currentDescriptionId !== registeredDescriptionId,
        ),
      );
    };
  }

  function registerError(registeredErrorId: string) {
    setErrorIds((currentErrorIds) =>
      currentErrorIds.includes(registeredErrorId)
        ? currentErrorIds
        : [...currentErrorIds, registeredErrorId],
    );

    return () => {
      setErrorIds((currentErrorIds) =>
        currentErrorIds.filter((currentErrorId) => currentErrorId !== registeredErrorId),
      );
    };
  }

  function validate() {
    setValidationAttempted(true);

    if (!valid()) {
      return false;
    }

    if (!context.nativeValidation) {
      return true;
    }

    const invalidAnswer = answers().find(
      (answer) =>
        isAnswerFilled(answer) && answer.element.willValidate && !answer.element.validity.valid,
    );

    if (!invalidAnswer) {
      return true;
    }

    invalidAnswer.element.focus();
    invalidAnswer.element.reportValidity();

    return false;
  }

  function focus() {
    element?.focus();
  }

  function focusInvalid() {
    const selectedInput = element?.querySelector<HTMLInputElement>(
      "input[data-filled][name]:not(:disabled)",
    );
    const firstControl = element?.querySelector<HTMLElement>(
      "input:not([type=hidden]):not(:disabled), textarea:not(:disabled)",
    );

    (selectedInput ?? firstControl ?? element)?.focus();
  }

  function reset() {
    setValidationAttempted(false);
    setSkipped(false);
    setSelectedAnswerIds(
      untrack(multiple) ? [...defaultSelectedAnswerIds] : defaultSelectedAnswerIds.slice(0, 1),
    );
    setResetVersion((version) => version + 1);
  }

  function skip() {
    if (required()) {
      return;
    }

    setSelectedAnswerIds([]);
    setSkipped(true);
  }

  createEffect(
    () => ({ answers: answers(), multiple: multiple() }),
    ({ answers: currentAnswers, multiple: nextMultiple }) => {
      const wasMultiple = previousMultiple;
      previousMultiple = nextMultiple;

      if (!wasMultiple || nextMultiple) {
        return;
      }

      setSelectedAnswerIds((currentAnswerIds) => {
        const selectedAnswer = currentAnswers.find((answer) =>
          currentAnswerIds.includes(answer.id),
        );

        return selectedAnswer ? [selectedAnswer.id] : [];
      });
    },
  );

  function getAnswerByElement(answerElement: Element) {
    return answers().find((answer) => answer.element === answerElement) ?? null;
  }

  function getAnswerByShortcut(shortcut: string) {
    const choiceShortcuts = shortcutByChoiceValue();

    if (choiceShortcuts) {
      const choiceValue = Array.from(choiceShortcuts.entries()).find(
        ([, choiceShortcut]) => choiceShortcut === shortcut,
      )?.[0];

      return (
        answers().find((answer) => answer.type === "choice" && answer.value === choiceValue) ?? null
      );
    }

    const answerId = Array.from(shortcutByAnswerId().entries()).find(
      ([, answerShortcut]) => answerShortcut === shortcut,
    )?.[0];

    return answers().find((answer) => answer.id === answerId) ?? null;
  }

  function moveAnswerFocus(currentElement: Element, direction: "next" | "previous") {
    const currentAnswers = answers();
    const currentIndex = currentAnswers.findIndex((answer) => answer.element === currentElement);
    const currentAnswer = currentIndex < 0 ? null : (currentAnswers[currentIndex] ?? null);

    if (
      !currentAnswers.length ||
      (isTextEntryTarget(currentElement) && !isEmptyNavigableInput(currentAnswer)) ||
      (currentIndex < 0 && currentElement !== element)
    ) {
      return false;
    }

    const nextAnswer =
      currentIndex < 0
        ? (currentAnswers.find(isAnswerFilled) ??
          (direction === "next" ? currentAnswers[0] : currentAnswers[currentAnswers.length - 1]))
        : currentAnswers[
            (currentIndex + (direction === "next" ? 1 : -1) + currentAnswers.length) %
              currentAnswers.length
          ];

    if (!nextAnswer || nextAnswer.element === currentElement) {
      return false;
    }

    if (currentIndex >= 0 && isRadioTarget(currentElement) && isRadioTarget(nextAnswer.element)) {
      return false;
    }

    nextAnswer.element.focus();

    if (nextAnswer.type === "choice" && isRadioTarget(nextAnswer.element)) {
      nextAnswer.element.click();
    }

    return true;
  }

  // Registered once the item mounts. The registration's changing fields are
  // getters, so the root tracks them without re-registering.
  onSettled(() => {
    if (!element) {
      return;
    }

    const registration: ItemRegistration = {
      get choices() {
        return answerControls().flatMap((answer) =>
          answer.type === "choice" ? [{ disabled: answer.ownDisabled, value: answer.value }] : [],
        );
      },
      get disabled() {
        return disabled();
      },
      element,
      focus,
      focusInvalid,
      getAnswerByElement,
      getAnswerByShortcut,
      moveAnswerFocus,
      get name() {
        return name();
      },
      get required() {
        return required();
      },
      reset,
      skip,
      get status() {
        return status();
      },
      validate,
    };

    return context.registerItem(registration);
  });

  const itemContext: QuestionnaireItemContextValue = {
    get active() {
      return active();
    },
    get disabled() {
      return disabled();
    },
    get hasInputAnswer() {
      return hasInputAnswer();
    },
    get invalid() {
      return invalid();
    },
    get multiple() {
      return multiple();
    },
    get name() {
      return name();
    },
    registerAnswerControl,
    registerAnswerSelection,
    registerDescription,
    registerError,
    get required() {
      return required();
    },
    get resetVersion() {
      return resetVersion();
    },
    get selectedAnswerIds() {
      return selectedAnswerIds();
    },
    setAnswerDefault,
    setAnswerSelectionFromInteraction,
    get shortcutByAnswerId() {
      return shortcutByAnswerId();
    },
    get shortcutByChoiceValue() {
      return shortcutByChoiceValue();
    },
    get shortcuts() {
      return context.shortcuts;
    },
    get status() {
      return status();
    },
    syncControlledAnswerSelection,
  };
  const setItemRef = (nextElement: HTMLFieldSetElement) => {
    element = nextElement;
  };
  const describedBy = () =>
    [...descriptionIds(), ...(invalid() ? errorIds() : []), props["aria-describedby"]]
      .filter(Boolean)
      .join(" ") || undefined;
  const keyShortcuts = () =>
    [
      props["aria-keyshortcuts"],
      active() ? "Meta+Enter Control+Enter" : undefined,
      active() && answers().length ? "ArrowUp ArrowDown" : undefined,
      active() && !context.first ? "ArrowLeft" : undefined,
      active() && !context.last && status() !== "unanswered" ? "ArrowRight" : undefined,
    ]
      .filter(Boolean)
      .join(" ") || undefined;
  const state: QuestionnaireItemState = {
    get active() {
      return active();
    },
    get disabled() {
      return disabled();
    },
    get invalid() {
      return invalid();
    },
    get multiple() {
      return multiple();
    },
    get required() {
      return required();
    },
    get status() {
      return status();
    },
  };

  return {
    context: itemContext,
    itemProps: {
      get "aria-describedby"() {
        return describedBy();
      },
      get "aria-invalid"() {
        return invalid() ? ("true" as const) : undefined;
      },
      get "aria-keyshortcuts"() {
        return keyShortcuts();
      },
      get disabled() {
        return disabled();
      },
      get hidden() {
        return !active();
      },
      get inert() {
        return !active();
      },
      ref: setItemRef,
      tabindex: -1,
    },
    state,
  };
}

export { useQuestionnaireItem };
