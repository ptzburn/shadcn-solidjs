// Solid 2 port of @shadcn/react/questionnaire (packages/react/src/questionnaire).
// Deliberate divergences from upstream:
// - Ships as the @ptzburn/shadcn-solid npm package (this directory); the
//   styled questionnaire.tsx is distributed through the registry and imports
//   from @ptzburn/shadcn-solid/questionnaire.
// - Hooks take the props object and read it lazily; the contexts and state
//   objects they return are objects of getters (read their fields in a tracked
//   scope, never destructure them). Item and answer registrations expose their
//   changing fields as getters and register once on mount instead of
//   re-registering a fresh object on every change.
// - Polymorphic parts use Kobalte's `as` instead of Base UI's `render`. A
//   render callback becomes an `as` component; the state it read arrives as the
//   data-* attributes in its props (e.g. props["data-status"]). Root (form) and
//   Item (fieldset) are not polymorphic, as upstream.
// - Intrinsic attributes are lowercase (`tabindex`, `class`, and Root's
//   `novalidate`, which still defaults to true); `aria-*` booleans are
//   "true"/undefined strings; `inert` and `hidden` are native boolean
//   attributes.
// - A consumer `ref` is composed with the internal ref, not replaced.
// - Questionnaire.Input listens to `input` events: its change callback is the
//   native `onInput` (React's onChange), and a consumer `onChange` keeps its
//   native meaning. Questionnaire.Choice keeps `onChange` (the native change
//   event of its input).
// - The Input's value and defaultValue are written to the element by an
//   effect (and rendered as the value attribute on the server) instead of
//   through props, because a Solid spread rewrites `value` on every pass. After
//   a change event the Choice and Input re-apply the state they settled on,
//   which is how React reverts a rejected controlled change.
// - Questionnaire.ChoiceInput releases its element when it unmounts through
//   the choice context's `detachInput` (React calls the ref with null).
// - Development warnings are computed while tracking the registrations and
//   emitted in a microtask, as upstream emits them from a layout effect.
// Everything else — module split, function names, branch order, data
// attributes — mirrors upstream so future upstream diffs apply mechanically.
import {
  QuestionnaireChoice as Choice,
  QuestionnaireChoiceInput as ChoiceInput,
  QuestionnaireChoiceLabel as ChoiceLabel,
  QuestionnaireChoices as Choices,
  QuestionnaireChoiceShortcut as ChoiceShortcut,
  QuestionnaireDescription as Description,
  QuestionnaireError as Error,
  QuestionnaireInput as Input,
  QuestionnaireItem as Item,
  QuestionnaireNext as Next,
  QuestionnairePrevious as Previous,
  QuestionnaireProgress as Progress,
  QuestionnaireRoot as Root,
  QuestionnaireSkip as Skip,
  QuestionnaireSubmit as Submit,
  QuestionnaireTitle as Title,
} from "./components.tsx";

const Questionnaire: {
  Root: typeof Root;
  Progress: typeof Progress;
  Item: typeof Item;
  Title: typeof Title;
  Description: typeof Description;
  Choices: typeof Choices;
  Choice: typeof Choice;
  ChoiceInput: typeof ChoiceInput;
  ChoiceLabel: typeof ChoiceLabel;
  ChoiceShortcut: typeof ChoiceShortcut;
  Input: typeof Input;
  Error: typeof Error;
  Previous: typeof Previous;
  Skip: typeof Skip;
  Next: typeof Next;
  Submit: typeof Submit;
} = {
  Root,
  Progress,
  Item,
  Title,
  Description,
  Choices,
  Choice,
  ChoiceInput,
  ChoiceLabel,
  ChoiceShortcut,
  Input,
  Error,
  Previous,
  Skip,
  Next,
  Submit,
};

export { Questionnaire };

export type {
  QuestionnaireChoiceDefinition,
  QuestionnaireInputType,
  QuestionnaireItemDefinition,
  QuestionnaireItemStatus,
  QuestionnaireShortcutMode,
} from "./types.ts";
