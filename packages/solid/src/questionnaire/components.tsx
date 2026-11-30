import type { PolymorphicProps } from "@kobalte/core/polymorphic";
import { Polymorphic } from "@kobalte/core/polymorphic";
import type { JSX, ValidComponent } from "@solidjs/web";
import { createEffect, createMemo, createUniqueId, omit, onCleanup } from "solid-js";

import {
  QuestionnaireChoiceContext,
  QuestionnaireContext,
  QuestionnaireItemContext,
  useQuestionnaireChoiceContext,
  useQuestionnaireContext,
  useQuestionnaireItemContext,
} from "./context.ts";
import type {
  QuestionnaireChoiceInputProps,
  QuestionnaireChoiceLabelProps,
  QuestionnaireChoiceProps,
  QuestionnaireChoiceShortcutProps,
  QuestionnaireChoicesProps,
  QuestionnaireDescriptionProps,
  QuestionnaireErrorProps,
  QuestionnaireInputProps,
  QuestionnaireItemProps,
  QuestionnaireItemStatus,
  QuestionnaireNavigationState,
  QuestionnaireNextProps,
  QuestionnairePreviousProps,
  QuestionnaireProgressProps,
  QuestionnaireRootProps,
  QuestionnaireSkipProps,
  QuestionnaireSubmitProps,
  QuestionnaireTitleProps,
} from "./types.ts";
import { useQuestionnaireChoice } from "./use-questionnaire-choice.ts";
import { useQuestionnaireInput } from "./use-questionnaire-input.ts";
import { useQuestionnaireItem } from "./use-questionnaire-item.ts";
import { useQuestionnaireRoot } from "./use-questionnaire-root.ts";
import { callEventHandler, getStateAttributes, isAttributeSet } from "./utils.ts";

type AsProp = { as?: ValidComponent };

const checkedAttributes = (isChecked: boolean) => ({
  "data-checked": isChecked ? "" : undefined,
  "data-unchecked": isChecked ? undefined : "",
});

function QuestionnaireRoot(props: QuestionnaireRootProps): JSX.Element {
  const others = omit(
    props,
    "children",
    "defaultItem",
    "item",
    "items",
    "novalidate",
    "onItemChange",
    "onKeyDown",
    "onReset",
    "onSubmit",
    "ref",
    "shortcuts",
  );
  const { context, rootProps, state } = useQuestionnaireRoot(props);
  const stateAttributes = createMemo(() => getStateAttributes(state));

  // A consumer onKeyDown runs first and can preventDefault to opt out.
  const handleKeyDown: JSX.EventHandler<HTMLFormElement, KeyboardEvent> = (event) => {
    callEventHandler(props.onKeyDown, event);
    rootProps.onKeyDown(event);
  };

  return (
    <QuestionnaireContext value={context}>
      <form
        ref={[rootProps.ref, props.ref]}
        {...stateAttributes()}
        data-shortcuts={rootProps["data-shortcuts"]}
        novalidate={props.novalidate ?? true}
        onKeyDown={handleKeyDown}
        onReset={rootProps.onReset}
        onSubmit={rootProps.onSubmit}
        {...others}
      >
        {props.children}
      </form>
    </QuestionnaireContext>
  );
}

function QuestionnaireProgress<T extends ValidComponent = "div">(
  props: PolymorphicProps<T, QuestionnaireProgressProps>,
): JSX.Element {
  const local = props as QuestionnaireProgressProps & AsProp;
  const others = omit(local, "as", "children");
  const context = useQuestionnaireContext("Questionnaire.Progress");
  const label = () =>
    context.total ? `Question ${context.current} of ${context.total}` : undefined;
  const stateAttributes = createMemo(() =>
    getStateAttributes({
      current: context.current,
      first: context.first,
      last: context.last,
      total: context.total,
    }),
  );

  return (
    <Polymorphic
      as={local.as ?? "div"}
      {...stateAttributes()}
      aria-label="Questionnaire progress"
      aria-live="polite"
      aria-valuemax={context.total || undefined}
      aria-valuemin={context.total ? 1 : undefined}
      aria-valuenow={context.total ? context.current : undefined}
      aria-valuetext={label()}
      role="progressbar"
      {...others}
    >
      {local.children ?? label()}
    </Polymorphic>
  );
}

function QuestionnaireItem(props: QuestionnaireItemProps): JSX.Element {
  const others = omit(
    props,
    "aria-describedby",
    "aria-keyshortcuts",
    "children",
    "disabled",
    "invalid",
    "multiple",
    "name",
    "onStatusChange",
    "ref",
    "required",
  );
  const { context, itemProps, state } = useQuestionnaireItem(props);
  const stateAttributes = createMemo(() =>
    getStateAttributes(state, {
      active: (isActive) => ({
        "data-active": isActive ? "" : undefined,
      }),
    }),
  );

  return (
    <QuestionnaireItemContext value={context}>
      <fieldset
        ref={[itemProps.ref, props.ref]}
        {...stateAttributes()}
        aria-describedby={itemProps["aria-describedby"]}
        aria-invalid={itemProps["aria-invalid"]}
        aria-keyshortcuts={itemProps["aria-keyshortcuts"]}
        disabled={itemProps.disabled}
        hidden={itemProps.hidden}
        inert={itemProps.inert}
        tabindex={itemProps.tabindex}
        {...others}
      >
        {props.children}
      </fieldset>
    </QuestionnaireItemContext>
  );
}

function QuestionnaireTitle<T extends ValidComponent = "legend">(
  props: PolymorphicProps<T, QuestionnaireTitleProps>,
): JSX.Element {
  const local = props as QuestionnaireTitleProps & AsProp;
  const others = omit(local, "as");

  useQuestionnaireItemContext("Questionnaire.Title");

  return <Polymorphic as={local.as ?? "legend"} {...others} />;
}

function QuestionnaireDescription<T extends ValidComponent = "p">(
  props: PolymorphicProps<T, QuestionnaireDescriptionProps>,
): JSX.Element {
  const local = props as QuestionnaireDescriptionProps & AsProp;
  const others = omit(local, "as", "id");
  const { registerDescription } = useQuestionnaireItemContext("Questionnaire.Description");
  const generatedId = createUniqueId();
  const descriptionId = () => (typeof local.id === "string" ? local.id : generatedId);

  createEffect(descriptionId, (id) => registerDescription(id));

  return <Polymorphic as={local.as ?? "p"} id={descriptionId()} {...others} />;
}

function QuestionnaireChoices<T extends ValidComponent = "div">(
  props: PolymorphicProps<T, QuestionnaireChoicesProps>,
): JSX.Element {
  const local = props as QuestionnaireChoicesProps & AsProp;
  const others = omit(local, "as");
  const context = useQuestionnaireItemContext("Questionnaire.Choices");
  const stateAttributes = createMemo(() => getStateAttributes({ shortcuts: context.shortcuts }));

  return <Polymorphic as={local.as ?? "div"} {...stateAttributes()} {...others} />;
}

function QuestionnaireChoice<T extends ValidComponent = "label">(
  props: PolymorphicProps<T, QuestionnaireChoiceProps>,
): JSX.Element {
  const local = props as QuestionnaireChoiceProps & AsProp;
  const others = omit(
    local,
    "as",
    "checked",
    "children",
    "defaultChecked",
    "disabled",
    "onChange",
    "value",
  );
  const { detachInput, inputProps, state } = useQuestionnaireChoice(local);
  const stateAttributes = createMemo(() =>
    getStateAttributes(state, { checked: checkedAttributes }),
  );

  return (
    <QuestionnaireChoiceContext value={{ detachInput, inputProps, state }}>
      <Polymorphic as={local.as ?? "label"} {...stateAttributes()} {...others}>
        {local.children}
      </Polymorphic>
    </QuestionnaireChoiceContext>
  );
}

function QuestionnaireChoiceInput<T extends ValidComponent = "input">(
  props: PolymorphicProps<T, QuestionnaireChoiceInputProps>,
): JSX.Element {
  const local = props as QuestionnaireChoiceInputProps & AsProp;
  const others = omit(local, "as", "ref");
  const { detachInput, inputProps, state } = useQuestionnaireChoiceContext(
    "Questionnaire.ChoiceInput",
  );
  const ownInputProps = omit(inputProps, "ref");
  const stateAttributes = createMemo(() =>
    getStateAttributes(state, { checked: checkedAttributes }),
  );
  let inputNode: HTMLInputElement | undefined;

  const setInput = (element: HTMLInputElement) => {
    inputNode = element;
    inputProps.ref(element);
  };

  onCleanup(() => detachInput(inputNode));

  return (
    <Polymorphic
      as={local.as ?? "input"}
      ref={[setInput, local.ref]}
      {...stateAttributes()}
      {...ownInputProps}
      {...others}
    />
  );
}

function QuestionnaireChoiceLabel<T extends ValidComponent = "span">(
  props: PolymorphicProps<T, QuestionnaireChoiceLabelProps>,
): JSX.Element {
  const local = props as QuestionnaireChoiceLabelProps & AsProp;
  const others = omit(local, "as");

  useQuestionnaireChoiceContext("Questionnaire.ChoiceLabel");

  return <Polymorphic as={local.as ?? "span"} {...others} />;
}

function QuestionnaireChoiceShortcut<T extends ValidComponent = "span">(
  props: PolymorphicProps<T, QuestionnaireChoiceShortcutProps>,
): JSX.Element {
  const local = props as QuestionnaireChoiceShortcutProps & AsProp;
  const others = omit(local, "as", "children");
  const { state } = useQuestionnaireChoiceContext("Questionnaire.ChoiceShortcut");
  const stateAttributes = createMemo(() => getStateAttributes({ shortcut: state.shortcut }));

  return (
    <Polymorphic
      as={local.as ?? "span"}
      {...stateAttributes()}
      aria-hidden="true"
      hidden={state.shortcut === null}
      {...others}
    >
      {local.children ?? state.shortcut}
    </Polymorphic>
  );
}

function QuestionnaireInput<T extends ValidComponent = "input">(
  props: PolymorphicProps<T, QuestionnaireInputProps>,
): JSX.Element {
  const local = props as QuestionnaireInputProps & AsProp;
  const others = omit(local, "as", "defaultValue", "disabled", "onInput", "ref", "type", "value");
  const { inputProps, state } = useQuestionnaireInput(local);
  const ownInputProps = omit(inputProps, "ref");
  const stateAttributes = createMemo(() =>
    getStateAttributes(state, {
      filled: (isFilled) => ({
        "data-empty": isFilled ? undefined : "",
        "data-filled": isFilled ? "" : undefined,
      }),
    }),
  );

  return (
    <Polymorphic
      as={local.as ?? "input"}
      ref={[inputProps.ref, local.ref]}
      {...stateAttributes()}
      {...ownInputProps}
      {...others}
    />
  );
}

function QuestionnaireError<T extends ValidComponent = "p">(
  props: PolymorphicProps<T, QuestionnaireErrorProps>,
): JSX.Element {
  const local = props as QuestionnaireErrorProps & AsProp;
  const others = omit(local, "as", "children", "id");
  const context = useQuestionnaireItemContext("Questionnaire.Error");
  const generatedId = createUniqueId();
  const errorId = () => (typeof local.id === "string" ? local.id : generatedId);
  const stateAttributes = createMemo(() => getStateAttributes({ invalid: context.invalid }));

  createEffect(errorId, (id) => context.registerError(id));

  return (
    <Polymorphic
      as={local.as ?? "p"}
      {...stateAttributes()}
      hidden={!context.invalid}
      id={errorId()}
      role={context.invalid ? "alert" : undefined}
      {...others}
    >
      {local.children ??
        (context.required
          ? "Choose an answer to continue."
          : "Choose an answer or skip this question.")}
    </Polymorphic>
  );
}

function QuestionnairePrevious<T extends ValidComponent = "button">(
  props: PolymorphicProps<T, QuestionnairePreviousProps>,
): JSX.Element {
  const local = props as QuestionnairePreviousProps & AsProp;
  const context = useQuestionnaireContext("Questionnaire.Previous");
  const visible = () => context.total > 1 && !context.first;

  const handleClick: JSX.EventHandler<HTMLButtonElement, MouseEvent> = (event) => {
    callEventHandler(local.onClick, event);

    if (!event.defaultPrevented) {
      context.goPrevious();
    }
  };

  return useRenderNavigationButton({
    get children() {
      return local.children ?? "Previous";
    },
    get disabled() {
      return isAttributeSet(local.disabled);
    },
    onClick: handleClick,
    props: local,
    get status() {
      return context.activeItemStatus;
    },
    get tabindex() {
      return local.tabindex;
    },
    get type() {
      return local.type ?? "button";
    },
    get visible() {
      return visible();
    },
  });
}

function QuestionnaireSkip<T extends ValidComponent = "button">(
  props: PolymorphicProps<T, QuestionnaireSkipProps>,
): JSX.Element {
  const local = props as QuestionnaireSkipProps & AsProp;
  const context = useQuestionnaireContext("Questionnaire.Skip");
  const visible = () => context.activeItemRequired === false;

  const handleClick: JSX.EventHandler<HTMLButtonElement, MouseEvent> = (event) => {
    callEventHandler(local.onClick, event);

    if (!event.defaultPrevented) {
      context.skipCurrent();
    }
  };

  return useRenderNavigationButton({
    get children() {
      return local.children ?? "Skip";
    },
    get disabled() {
      return isAttributeSet(local.disabled);
    },
    onClick: handleClick,
    props: local,
    get status() {
      return context.activeItemStatus;
    },
    get tabindex() {
      return local.tabindex;
    },
    get type() {
      return local.type ?? "button";
    },
    get visible() {
      return visible();
    },
  });
}

function QuestionnaireNext<T extends ValidComponent = "button">(
  props: PolymorphicProps<T, QuestionnaireNextProps>,
): JSX.Element {
  const local = props as QuestionnaireNextProps & AsProp;
  const context = useQuestionnaireContext("Questionnaire.Next");
  const visible = () => context.total > 1 && !context.last;

  const handleClick: JSX.EventHandler<HTMLButtonElement, MouseEvent> = (event) => {
    callEventHandler(local.onClick, event);

    if (!event.defaultPrevented) {
      context.goNext();
    }
  };

  return useRenderNavigationButton({
    get children() {
      return local.children ?? "Next";
    },
    get disabled() {
      return isAttributeSet(local.disabled);
    },
    onClick: handleClick,
    props: local,
    shortcut: "Enter",
    get status() {
      return context.activeItemStatus;
    },
    get tabindex() {
      return local.tabindex;
    },
    get type() {
      return local.type ?? "button";
    },
    get visible() {
      return visible();
    },
  });
}

function QuestionnaireSubmit<T extends ValidComponent = "button">(
  props: PolymorphicProps<T, QuestionnaireSubmitProps>,
): JSX.Element {
  const local = props as QuestionnaireSubmitProps & AsProp;
  const context = useQuestionnaireContext("Questionnaire.Submit");
  const visible = () => context.total > 0 && context.last;

  const handleClick: JSX.EventHandler<HTMLButtonElement, MouseEvent> = (event) => {
    callEventHandler(local.onClick, event);
  };

  return useRenderNavigationButton({
    get children() {
      return local.children ?? "Submit";
    },
    get disabled() {
      return isAttributeSet(local.disabled);
    },
    onClick: handleClick,
    props: local,
    shortcut: "Enter",
    get status() {
      return context.activeItemStatus;
    },
    get tabindex() {
      return local.tabindex;
    },
    get type() {
      return local.type ?? "submit";
    },
    get visible() {
      return visible();
    },
  });
}

// Options are read lazily (pass getters), so the rendered button stays
// reactive.
function useRenderNavigationButton(options: {
  children: JSX.Element;
  disabled: boolean;
  onClick: JSX.EventHandler<HTMLButtonElement, MouseEvent>;
  props: QuestionnaireNextProps & AsProp;
  shortcut?: "Enter";
  status: QuestionnaireItemStatus | null;
  tabindex: QuestionnaireNextProps["tabindex"];
  type: QuestionnaireNextProps["type"];
  visible: boolean;
}): JSX.Element {
  const others = omit(options.props, "as", "children", "disabled", "onClick", "tabindex", "type");
  const activeShortcut = () =>
    options.visible && !options.disabled ? (options.shortcut ?? null) : null;
  const stateAttributes = createMemo(() => {
    const state: QuestionnaireNavigationState = {
      disabled: options.disabled,
      shortcut: activeShortcut(),
      status: options.status,
      visible: options.visible,
    };

    return getStateAttributes(state, {
      visible: (isVisible) => ({
        "data-hidden": isVisible ? undefined : "",
        "data-visible": isVisible ? "" : undefined,
      }),
    });
  });

  return (
    <Polymorphic
      as={options.props.as ?? "button"}
      {...stateAttributes()}
      aria-hidden={!options.visible ? "true" : undefined}
      aria-keyshortcuts={activeShortcut() ?? undefined}
      disabled={options.disabled}
      hidden={!options.visible}
      inert={!options.visible}
      onClick={options.onClick}
      tabindex={options.visible ? options.tabindex : -1}
      type={options.type}
      {...others}
    >
      {options.children}
    </Polymorphic>
  );
}

export {
  QuestionnaireChoice,
  QuestionnaireChoiceInput,
  QuestionnaireChoiceLabel,
  QuestionnaireChoiceShortcut,
  QuestionnaireChoices,
  QuestionnaireDescription,
  QuestionnaireError,
  QuestionnaireInput,
  QuestionnaireItem,
  QuestionnaireNext,
  QuestionnairePrevious,
  QuestionnaireProgress,
  QuestionnaireRoot,
  QuestionnaireSkip,
  QuestionnaireSubmit,
  QuestionnaireTitle,
};
