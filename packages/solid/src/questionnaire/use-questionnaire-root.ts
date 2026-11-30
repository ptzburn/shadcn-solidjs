import type { JSX } from "@solidjs/web";
import { createEffect, createMemo, createSignal, untrack } from "solid-js";

import {
  createQuestionnaireCollection,
  getCollectionDefinitionWarnings,
  getCollectionRegistrationWarnings,
  getInitialItemName,
} from "./collection.ts";
import type {
  ItemRegistration,
  PendingFocus,
  QuestionnaireContextValue,
  QuestionnaireRootProps,
  QuestionnaireRootState,
} from "./types.ts";
import {
  areArraysEqual,
  callEventHandler,
  compareItemOrder,
  getShortcutFromKey,
  isAnswerFilled,
  isRadioTarget,
  isTextEntryTarget,
} from "./utils.ts";

type UseQuestionnaireRootParameters = Pick<
  QuestionnaireRootProps,
  | "defaultItem"
  | "item"
  | "items"
  | "novalidate"
  | "onItemChange"
  | "onReset"
  | "onSubmit"
  | "shortcuts"
>;

type FormEvent<E extends Event> = E & {
  currentTarget: HTMLFormElement;
  target: Element;
};

// Takes the Root props object itself and reads it lazily, so every derived
// value stays reactive.
function useQuestionnaireRoot(props: UseQuestionnaireRootParameters) {
  const collection = createMemo(() => createQuestionnaireCollection(props.items));
  const [registrations, setRegistrations] = createSignal<ItemRegistration[]>([]);
  const [uncontrolledItem, setUncontrolledItem] = createSignal<string | null>(
    untrack(() => getInitialItemName(collection(), props.defaultItem)),
  );
  const [rootElement, setRootElement] = createSignal<HTMLFormElement | null>(null);
  const [domVersion, setDomVersion] = createSignal(0);
  let pendingFocus: PendingFocus | null = null;
  const controlled = () => props.item !== undefined;
  const activeItemName = createMemo(() =>
    controlled() ? (props.item as string) : uncontrolledItem(),
  );
  let previousActiveItemName = untrack(activeItemName);
  const nativeValidation = () => props.novalidate === false;
  const shortcuts = () => props.shortcuts ?? null;

  let activeWarnings = new Set<string>();

  if (process.env.NODE_ENV !== "production") {
    createEffect(
      () => {
        const currentCollection = collection();

        if (!currentCollection || !rootElement()) {
          return null;
        }

        return [
          ...getCollectionDefinitionWarnings(currentCollection, props.defaultItem),
          ...getCollectionRegistrationWarnings(currentCollection, registrations(), shortcuts()),
        ];
      },
      (warnings) => {
        if (!warnings) {
          activeWarnings.clear();
          return;
        }

        let cancelled = false;

        queueMicrotask(() => {
          if (cancelled) {
            return;
          }

          const nextActiveWarnings = new Set(warnings);

          nextActiveWarnings.forEach((warning) => {
            if (!activeWarnings.has(warning)) {
              console.warn(`[Questionnaire] ${warning}`);
            }
          });

          activeWarnings = nextActiveWarnings;
        });

        return () => {
          cancelled = true;
        };
      },
    );
  }

  createEffect(rootElement, (element) => {
    if (!element || typeof MutationObserver === "undefined") {
      return;
    }

    const observer = new MutationObserver(() => {
      setDomVersion((version) => version + 1);
    });

    observer.observe(element, { childList: true, subtree: true });

    return () => observer.disconnect();
  });

  const runtimeItems = createMemo(
    () => {
      domVersion();

      return registrations()
        .filter((registration) => !registration.disabled)
        .sort(compareItemOrder);
    },
    { equals: areArraysEqual },
  );
  const runtimeItemByName = createMemo(
    () => new Map(runtimeItems().map((runtimeItem) => [runtimeItem.name, runtimeItem])),
  );
  const logicalItems = createMemo(() => collection()?.enabledItems ?? runtimeItems());
  const currentIndex = createMemo(() =>
    logicalItems().findIndex((logicalItem) => logicalItem.name === activeItemName()),
  );
  const activeItem = createMemo(() => {
    const name = activeItemName();

    return currentIndex() < 0 || !name ? null : (runtimeItemByName().get(name) ?? null);
  });
  const activeDefinition = () => {
    const name = activeItemName();

    return name ? collection()?.itemByName.get(name) : undefined;
  };
  const activeItemRequired = createMemo(() => {
    const definition = activeDefinition();

    return currentIndex() < 0
      ? null
      : definition
        ? Boolean(definition.required)
        : (activeItem()?.required ?? false);
  });
  const activeItemStatus = createMemo(() =>
    currentIndex() < 0 ? null : (activeItem()?.status ?? (activeItemName() ? "unanswered" : null)),
  );
  const orderedRegistrations = createMemo(() => {
    const currentCollection = collection();

    return currentCollection
      ? currentCollection.enabledItems.flatMap((definition) => {
          const registration = runtimeItemByName().get(definition.name);

          return registration ? [registration] : [];
        })
      : runtimeItems();
  });
  const total = createMemo(() => logicalItems().length);
  const current = createMemo(() => (currentIndex() < 0 ? 0 : currentIndex() + 1));
  const first = createMemo(() => total() > 0 && currentIndex() === 0);
  const last = createMemo(() => total() > 0 && currentIndex() === total() - 1);

  // Called from handlers and from the navigation effect's apply phase; it acts
  // on the current values and must not subscribe to them.
  function setItem(nextItem: string, focusTarget: PendingFocus["target"] = "item") {
    untrack(() => {
      if (nextItem === activeItemName()) {
        return;
      }

      pendingFocus = {
        name: nextItem,
        target: focusTarget,
      };

      if (!controlled()) {
        setUncontrolledItem(nextItem);
      }

      props.onItemChange?.(nextItem);
    });
  }

  createEffect(
    () => ({
      activeItem: activeItem(),
      activeItemName: activeItemName(),
      controlled: controlled(),
      currentIndex: currentIndex(),
      logicalItems: logicalItems(),
      total: total(),
    }),
    ({
      activeItem: currentActiveItem,
      activeItemName: currentActiveItemName,
      controlled: isControlled,
      currentIndex: index,
      logicalItems: currentLogicalItems,
      total: currentTotal,
    }) => {
      if (currentTotal === 0) {
        return;
      }

      if (index < 0) {
        if (!isControlled && currentActiveItemName === null) {
          setUncontrolledItem(currentLogicalItems[0].name);
          return;
        }

        setItem(currentLogicalItems[0].name);
        return;
      }

      const currentPendingFocus = pendingFocus;
      const activeItemChanged = previousActiveItemName !== currentActiveItemName;

      previousActiveItemName = currentActiveItemName;

      if (!currentPendingFocus || currentPendingFocus.name !== currentActiveItemName) {
        if (isControlled && activeItemChanged) {
          pendingFocus = null;
          currentActiveItem?.focus();
        }

        return;
      }

      if (currentPendingFocus.target === "invalid") {
        currentActiveItem?.focusInvalid();
      } else {
        currentActiveItem?.focus();
      }

      pendingFocus = null;
    },
  );

  function registerItem(registration: ItemRegistration) {
    setRegistrations((currentRegistrations) => [
      ...currentRegistrations.filter(
        (currentRegistration) =>
          currentRegistration.element !== registration.element &&
          currentRegistration.name !== registration.name,
      ),
      registration,
    ]);

    return () => {
      setRegistrations((currentRegistrations) =>
        currentRegistrations.filter((currentRegistration) => currentRegistration !== registration),
      );
    };
  }

  function goPrevious() {
    const index = currentIndex();

    if (index <= 0) {
      return;
    }

    setItem(logicalItems()[index - 1].name);
  }

  function goNext() {
    const currentActiveItem = activeItem();
    const index = currentIndex();

    if (!currentActiveItem || index >= total() - 1) {
      return;
    }

    if (!currentActiveItem.validate()) {
      currentActiveItem.focusInvalid();
      return;
    }

    setItem(logicalItems()[index + 1].name);
  }

  function confirmCurrent() {
    const currentActiveItem = activeItem();

    if (!currentActiveItem) {
      return;
    }

    if (!currentActiveItem.validate()) {
      currentActiveItem.focusInvalid();
      return;
    }

    if (last()) {
      rootElement()?.requestSubmit();
      return;
    }

    setItem(logicalItems()[currentIndex() + 1].name);
  }

  function skipCurrent() {
    const currentActiveItem = activeItem();

    if (!currentActiveItem || currentActiveItem.required) {
      return;
    }

    currentActiveItem.skip();

    if (!last()) {
      setItem(logicalItems()[currentIndex() + 1].name);
      return;
    }

    queueMicrotask(() => {
      rootElement()?.requestSubmit();
    });
  }

  function handleReset(event: FormEvent<Event>) {
    callEventHandler(props.onReset, event);

    if (event.defaultPrevented) {
      return;
    }

    for (const registration of registrations()) {
      registration.reset();
    }

    const currentCollection = collection();
    const currentRuntimeItems = runtimeItems();
    const resetItemName = currentCollection
      ? getInitialItemName(currentCollection, props.defaultItem)
      : (currentRuntimeItems.find((registration) => registration.name === props.defaultItem)
          ?.name ?? currentRuntimeItems[0]?.name);

    if (resetItemName) {
      setItem(resetItemName);
    }
  }

  function handleSubmit(event: FormEvent<SubmitEvent>) {
    const firstInvalidItem = orderedRegistrations().find(
      (registration) => !registration.validate(),
    );

    if (firstInvalidItem) {
      event.preventDefault();
      setItem(firstInvalidItem.name, "invalid");

      if (firstInvalidItem.name === activeItemName()) {
        firstInvalidItem.focusInvalid();
        pendingFocus = null;
      }

      return;
    }

    callEventHandler(props.onSubmit, event);
  }

  function handleKeyDown(event: KeyboardEvent) {
    const currentActiveItem = activeItem();

    if (
      event.defaultPrevented ||
      event.isComposing ||
      event.keyCode === 229 ||
      !currentActiveItem ||
      !(event.target instanceof Element)
    ) {
      return;
    }

    if (
      event.key === "Enter" &&
      (event.metaKey || event.ctrlKey) &&
      !event.altKey &&
      !event.shiftKey
    ) {
      event.preventDefault();

      if (!event.repeat) {
        confirmCurrent();
      }

      return;
    }

    if (event.metaKey || event.ctrlKey || event.altKey) {
      return;
    }

    if (event.key === "ArrowUp" || event.key === "ArrowDown") {
      const moved = currentActiveItem.moveAnswerFocus(
        event.target,
        event.key === "ArrowDown" ? "next" : "previous",
      );

      if (moved) {
        event.preventDefault();
        return;
      }
    }

    if (
      (event.key === "ArrowLeft" || event.key === "ArrowRight") &&
      !isTextEntryTarget(event.target) &&
      !isRadioTarget(event.target)
    ) {
      event.preventDefault();

      if (event.repeat) {
        return;
      }

      if (event.key === "ArrowLeft") {
        goPrevious();
      } else if (currentActiveItem.status !== "unanswered") {
        goNext();
      }

      return;
    }

    if (event.key === "Enter") {
      const answer = currentActiveItem.getAnswerByElement(event.target);

      if (!answer) {
        return;
      }

      event.preventDefault();

      if (!event.repeat && isAnswerFilled(answer)) {
        confirmCurrent();
      }

      return;
    }

    const shortcutMode = shortcuts();

    if (!shortcutMode || isTextEntryTarget(event.target)) {
      return;
    }

    const shortcut = getShortcutFromKey(event.key, shortcutMode);
    const answer = shortcut ? currentActiveItem.getAnswerByShortcut(shortcut) : null;

    if (!answer) {
      return;
    }

    event.preventDefault();

    if (event.repeat) {
      return;
    }

    answer.element.focus();

    if (answer.type === "choice") {
      answer.element.click();
    }
  }

  const state: QuestionnaireRootState = {
    get current() {
      return current();
    },
    get first() {
      return first();
    },
    get last() {
      return last();
    },
    get total() {
      return total();
    },
  };
  const context: QuestionnaireContextValue = {
    get current() {
      return current();
    },
    get first() {
      return first();
    },
    get last() {
      return last();
    },
    get total() {
      return total();
    },
    get activeItem() {
      return activeItem();
    },
    get activeItemName() {
      return activeItemName();
    },
    get activeItemRequired() {
      return activeItemRequired();
    },
    get activeItemStatus() {
      return activeItemStatus();
    },
    get domVersion() {
      return domVersion();
    },
    goNext,
    goPrevious,
    get itemDefinitionByName() {
      return collection()?.itemByName ?? null;
    },
    get nativeValidation() {
      return nativeValidation();
    },
    registerItem,
    get shortcuts() {
      return shortcuts();
    },
    skipCurrent,
  };
  const setRootRef = (element: HTMLFormElement) => {
    setRootElement(element);
  };

  return {
    context,
    rootProps: {
      get "data-shortcuts"() {
        return shortcuts() ?? undefined;
      },
      onKeyDown: handleKeyDown as JSX.EventHandler<HTMLFormElement, KeyboardEvent>,
      onReset: handleReset as JSX.EventHandler<HTMLFormElement, Event>,
      onSubmit: handleSubmit as JSX.EventHandler<HTMLFormElement, SubmitEvent>,
      ref: setRootRef,
    },
    state,
  };
}

export { useQuestionnaireRoot };
