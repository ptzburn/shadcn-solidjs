import type { JSX } from "@solidjs/web";

import type {
  AnswerControlRegistration,
  ItemRegistration,
  QuestionnaireShortcutMode,
} from "./types.ts";

function hasInputValue(value: unknown) {
  if (Array.isArray(value)) {
    return value.some((item) => String(item).trim().length > 0);
  }

  return value !== undefined && value !== null && String(value).trim().length > 0;
}

function getShortcutKeys(shortcuts: QuestionnaireShortcutMode | null) {
  if (shortcuts === "letters") {
    return Array.from({ length: 26 }, (_, index) => String.fromCharCode(65 + index));
  }

  if (shortcuts === "numbers") {
    return Array.from({ length: 9 }, (_, index) => String(index + 1));
  }

  return [];
}

function getShortcutFromKey(key: string, shortcuts: QuestionnaireShortcutMode) {
  const normalizedKey = shortcuts === "letters" ? key.toUpperCase() : key;

  return getShortcutKeys(shortcuts).includes(normalizedKey) ? normalizedKey : null;
}

function getAnswerKeyShortcuts(shortcut: string | null, filled: boolean) {
  return [shortcut, filled ? "Enter" : null].filter(Boolean).join(" ") || undefined;
}

function isAnswerFilled(answer: AnswerControlRegistration) {
  if (answer.type === "choice") {
    return answer.element.checked;
  }

  return answer.element.hasAttribute("name") && hasInputValue(answer.element.value);
}

function isEmptyNavigableInput(answer: AnswerControlRegistration | null) {
  return (
    answer?.type === "input" &&
    ["email", "password", "search", "tel", "text", "url"].includes(answer.element.type) &&
    !hasInputValue(answer.element.value)
  );
}

function isTextEntryTarget(element: Element) {
  if (element instanceof HTMLTextAreaElement || element instanceof HTMLSelectElement) {
    return true;
  }

  if (element instanceof HTMLInputElement) {
    return !["button", "checkbox", "radio", "reset", "submit"].includes(element.type);
  }

  return element instanceof HTMLElement && element.isContentEditable;
}

function isRadioTarget(element: Element) {
  return element instanceof HTMLInputElement && element.type === "radio";
}

function compareItemOrder(firstItem: ItemRegistration, secondItem: ItemRegistration) {
  if (firstItem.element === secondItem.element) {
    return 0;
  }

  const position = firstItem.element.compareDocumentPosition(secondItem.element);

  if (position & Node.DOCUMENT_POSITION_FOLLOWING) {
    return -1;
  }

  if (position & Node.DOCUMENT_POSITION_PRECEDING) {
    return 1;
  }

  return 0;
}

function compareAnswerOrder(
  firstAnswer: AnswerControlRegistration,
  secondAnswer: AnswerControlRegistration,
) {
  if (firstAnswer.element === secondAnswer.element) {
    return 0;
  }

  const position = firstAnswer.element.compareDocumentPosition(secondAnswer.element);

  if (position & Node.DOCUMENT_POSITION_FOLLOWING) {
    return -1;
  }

  if (position & Node.DOCUMENT_POSITION_PRECEDING) {
    return 1;
  }

  return 0;
}

// Memo equality for the sorted registration lists: a re-sort that keeps the
// same members in the same order is not a change (React compares deps, not
// results, so upstream re-renders and settles instead).
function areArraysEqual<T>(previous: readonly T[], next: readonly T[]) {
  return previous.length === next.length && previous.every((value, index) => value === next[index]);
}

// Solid's boolean attribute props accept "" for "present" as well as true.
function isAttributeSet(value: boolean | "" | undefined) {
  return value === true || value === "";
}

// Invokes a Solid event-handler prop, supporting both the bare-function and the
// bound-array form that JSX.EventHandlerUnion allows.
function callEventHandler<T, E extends Event>(
  handler: JSX.EventHandlerUnion<T, E> | undefined,
  event: E & { currentTarget: T; target: Element },
): void {
  if (!handler) {
    return;
  }

  if (typeof handler === "function") {
    handler(event);
  } else {
    handler[0](handler[1], event);
  }
}

type StateAttributesMapping<State> = {
  [Key in keyof State]?: (value: State[Key]) => Record<string, string | undefined>;
};

// Stands in for upstream useRender's state handling: each state key becomes
// data-<kebab-key> (true → "", false/null → omitted, other values →
// String(value)) unless a mapping entry renders it. Omitted attributes are
// kept as undefined so a spread removes them when the state changes.
function getStateAttributes<State extends object>(
  state: State,
  stateAttributesMapping?: StateAttributesMapping<State>,
) {
  const attributes: Record<string, string | undefined> = {};

  for (const key of Object.keys(state) as (keyof State & string)[]) {
    const value = state[key];
    const mapping = stateAttributesMapping?.[key];

    if (mapping) {
      Object.assign(attributes, mapping(value));
      continue;
    }

    const name =
      key === "slot"
        ? "data-slot"
        : `data-${key.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)}`;

    attributes[name] =
      value === true
        ? ""
        : value === false || value === null || value === undefined
          ? undefined
          : String(value);
  }

  return attributes;
}

export {
  areArraysEqual,
  callEventHandler,
  getStateAttributes,
  compareAnswerOrder,
  compareItemOrder,
  getAnswerKeyShortcuts,
  getShortcutFromKey,
  getShortcutKeys,
  hasInputValue,
  type StateAttributesMapping,
  isAnswerFilled,
  isAttributeSet,
  isEmptyNavigableInput,
  isRadioTarget,
  isTextEntryTarget,
};
