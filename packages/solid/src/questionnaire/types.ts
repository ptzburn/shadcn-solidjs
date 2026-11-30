import type { ComponentProps, JSX } from "@solidjs/web";

type QuestionnaireItemStatus = "unanswered" | "answered" | "skipped";
type QuestionnaireShortcutMode = "letters" | "numbers";

type QuestionnaireChoiceDefinition = {
  disabled?: boolean;
  value: string;
};

type QuestionnaireItemDefinition = {
  choices?: readonly QuestionnaireChoiceDefinition[];
  disabled?: boolean;
  name: string;
  required?: boolean;
};

type QuestionnaireRootState = {
  current: number;
  first: boolean;
  last: boolean;
  total: number;
};

type QuestionnaireRootProps = Omit<ComponentProps<"form">, "defaultValue" | "value"> & {
  defaultItem?: string;
  item?: string;
  items?: readonly QuestionnaireItemDefinition[];
  onItemChange?: (item: string) => void;
  shortcuts?: QuestionnaireShortcutMode;
};

type QuestionnaireProgressState = QuestionnaireRootState;

type QuestionnaireProgressProps = ComponentProps<"div">;

type QuestionnaireItemState = {
  active: boolean;
  disabled: boolean;
  invalid: boolean;
  multiple: boolean;
  required: boolean;
  status: QuestionnaireItemStatus;
};

type QuestionnaireItemProps = Omit<ComponentProps<"fieldset">, "name" | "value"> & {
  invalid?: boolean;
  name: string;
  multiple?: boolean;
  onStatusChange?: (status: QuestionnaireItemStatus) => void;
  required?: boolean;
};

type QuestionnaireTitleProps = ComponentProps<"legend">;
type QuestionnaireDescriptionProps = ComponentProps<"p">;
type QuestionnaireChoicesState = {
  shortcuts: QuestionnaireShortcutMode | null;
};

type QuestionnaireChoicesProps = ComponentProps<"div">;
type QuestionnaireErrorProps = ComponentProps<"p">;

type QuestionnaireChoiceState = {
  checked: boolean;
  disabled: boolean;
  invalid: boolean;
  shortcut: string | null;
  type: "checkbox" | "radio";
};

type QuestionnaireChoiceInputElementProps = Omit<ComponentProps<"input">, "ref"> & {
  ref: (element: HTMLInputElement) => void;
};

type QuestionnaireChoiceContextValue = {
  // Called by Questionnaire.ChoiceInput when its input unmounts (React calls
  // the ref with null instead).
  detachInput: (element: HTMLInputElement | undefined) => void;
  inputProps: QuestionnaireChoiceInputElementProps;
  state: QuestionnaireChoiceState;
};

type QuestionnaireChoiceProps = Omit<ComponentProps<"label">, "onChange"> & {
  checked?: boolean;
  defaultChecked?: boolean;
  disabled?: boolean;
  onChange?: JSX.EventHandlerUnion<HTMLInputElement, Event>;
  value: string;
};

type QuestionnaireChoiceInputProps = Omit<
  ComponentProps<"input">,
  "checked" | "defaultChecked" | "disabled" | "name" | "onChange" | "required" | "type" | "value"
>;

type QuestionnaireChoiceLabelProps = ComponentProps<"span">;

type QuestionnaireChoiceShortcutState = Pick<QuestionnaireChoiceState, "shortcut">;

type QuestionnaireChoiceShortcutProps = ComponentProps<"span">;

type QuestionnaireInputState = {
  disabled: boolean;
  filled: boolean;
  invalid: boolean;
};

type QuestionnaireInputType =
  | "date"
  | "datetime-local"
  | "email"
  | "month"
  | "number"
  | "password"
  | "search"
  | "tel"
  | "text"
  | "time"
  | "url"
  | "week";

type QuestionnaireInputProps = Omit<ComponentProps<"input">, "form" | "name" | "type"> & {
  type?: QuestionnaireInputType;
};

type QuestionnaireNavigationState = {
  disabled: boolean;
  shortcut: "Enter" | null;
  status: QuestionnaireItemStatus | null;
  visible: boolean;
};

type QuestionnairePreviousProps = ComponentProps<"button">;

type QuestionnaireSkipProps = ComponentProps<"button">;

type QuestionnaireNextProps = ComponentProps<"button">;

type QuestionnaireSubmitProps = ComponentProps<"button">;

// Registrations expose their changing fields as getters, so the root and the
// item read them reactively (upstream re-registers a fresh object on change).
type AnswerControlRegistration = {
  readonly disabled: boolean;
  element: HTMLInputElement;
  id: string;
} & (
  | {
      readonly ownDisabled: boolean;
      type: "choice";
      readonly value: string;
    }
  | {
      type: "input";
    }
);

type ChoiceRegistration = {
  disabled: boolean;
  value: string;
};

type ItemRegistration = {
  readonly choices: readonly ChoiceRegistration[];
  readonly disabled: boolean;
  element: HTMLFieldSetElement;
  focus: () => void;
  focusInvalid: () => void;
  getAnswerByElement: (element: Element) => AnswerControlRegistration | null;
  getAnswerByShortcut: (shortcut: string) => AnswerControlRegistration | null;
  moveAnswerFocus: (element: Element, direction: "next" | "previous") => boolean;
  readonly name: string;
  readonly required: boolean;
  reset: () => void;
  skip: () => void;
  readonly status: QuestionnaireItemStatus;
  validate: () => boolean;
};

type PendingFocus = {
  name: string;
  target: "invalid" | "item";
};

// Context values are objects of getters: read their fields in a tracked
// scope (JSX, a memo, an effect) and never destructure them.
type QuestionnaireContextValue = QuestionnaireRootState & {
  activeItem: ItemRegistration | null;
  activeItemName: string | null;
  activeItemRequired: boolean | null;
  activeItemStatus: QuestionnaireItemStatus | null;
  domVersion: number;
  goNext: () => void;
  goPrevious: () => void;
  nativeValidation: boolean;
  itemDefinitionByName: ReadonlyMap<string, QuestionnaireItemDefinition> | null;
  registerItem: (registration: ItemRegistration) => () => void;
  shortcuts: QuestionnaireShortcutMode | null;
  skipCurrent: () => void;
};

type QuestionnaireItemContextValue = {
  active: boolean;
  disabled: boolean;
  hasInputAnswer: boolean;
  invalid: boolean;
  multiple: boolean;
  name: string;
  registerAnswerControl: (registration: AnswerControlRegistration) => () => void;
  registerAnswerSelection: (answerId: string, defaultSelected: boolean) => () => void;
  registerDescription: (descriptionId: string) => () => void;
  registerError: (errorId: string) => () => void;
  required: boolean;
  resetVersion: number;
  selectedAnswerIds: string[];
  setAnswerDefault: (answerId: string, defaultSelected: boolean) => void;
  setAnswerSelectionFromInteraction: (answerId: string, selected: boolean) => void;
  shortcutByAnswerId: ReadonlyMap<string, string>;
  shortcutByChoiceValue: ReadonlyMap<string, string> | null;
  shortcuts: QuestionnaireShortcutMode | null;
  status: QuestionnaireItemStatus;
  syncControlledAnswerSelection: (answerId: string, selected: boolean) => void;
};

export type {
  AnswerControlRegistration,
  ChoiceRegistration,
  ItemRegistration,
  PendingFocus,
  QuestionnaireChoiceContextValue,
  QuestionnaireChoiceDefinition,
  QuestionnaireChoiceInputElementProps,
  QuestionnaireChoiceInputProps,
  QuestionnaireChoiceLabelProps,
  QuestionnaireChoiceProps,
  QuestionnaireChoiceShortcutProps,
  QuestionnaireChoiceShortcutState,
  QuestionnaireChoiceState,
  QuestionnaireChoicesProps,
  QuestionnaireChoicesState,
  QuestionnaireContextValue,
  QuestionnaireDescriptionProps,
  QuestionnaireErrorProps,
  QuestionnaireInputProps,
  QuestionnaireInputState,
  QuestionnaireInputType,
  QuestionnaireItemContextValue,
  QuestionnaireItemDefinition,
  QuestionnaireItemProps,
  QuestionnaireItemState,
  QuestionnaireItemStatus,
  QuestionnaireNavigationState,
  QuestionnaireNextProps,
  QuestionnairePreviousProps,
  QuestionnaireProgressProps,
  QuestionnaireProgressState,
  QuestionnaireRootProps,
  QuestionnaireRootState,
  QuestionnaireShortcutMode,
  QuestionnaireSkipProps,
  QuestionnaireSubmitProps,
  QuestionnaireTitleProps,
};
