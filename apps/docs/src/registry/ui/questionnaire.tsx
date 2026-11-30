import type { PolymorphicProps } from "@kobalte/core/polymorphic";
import { Questionnaire as QuestionnairePrimitive } from "@ptzburn/shadcn-solid/questionnaire";
import type { ComponentProps, ValidComponent } from "@solidjs/web";
import { cn } from "~/lib/utils.ts";
import { IconPlaceholder } from "~/registry/icons/icon-placeholder.tsx";
import type { Component } from "solid-js";
import { omit } from "solid-js";
import type { ButtonProps } from "./button.tsx";
import { buttonVariants } from "./button.tsx";

type ButtonVariantProps = Pick<ButtonProps, "size" | "variant">;

const Questionnaire: Component<ComponentProps<typeof QuestionnairePrimitive.Root>> = (props) => {
  const others = omit(props, "class");
  return (
    <QuestionnairePrimitive.Root
      data-slot="questionnaire"
      class={cn("cn-questionnaire flex w-full min-w-0 flex-col", props.class)}
      {...others}
    />
  );
};

const QuestionnaireProgress = <T extends ValidComponent = "div">(
  props: PolymorphicProps<T, ComponentProps<"div">>,
) => {
  const local = props as ComponentProps<"div">;
  const others = omit(local, "class");
  return (
    <QuestionnairePrimitive.Progress
      data-slot="questionnaire-progress"
      class={cn(
        "cn-questionnaire-progress min-h-[1lh] w-fit min-w-[14ch] font-medium text-muted-foreground tabular-nums",
        local.class,
      )}
      {...others}
    />
  );
};

const QuestionnaireItem: Component<ComponentProps<typeof QuestionnairePrimitive.Item>> = (
  props,
) => {
  const others = omit(props, "class");
  return (
    <QuestionnairePrimitive.Item
      data-slot="questionnaire-item"
      class={cn("cn-questionnaire-item min-w-0 border-0 p-0 outline-none", props.class)}
      {...others}
    />
  );
};

const QuestionnaireTitle = <T extends ValidComponent = "legend">(
  props: PolymorphicProps<T, ComponentProps<"legend">>,
) => {
  const local = props as ComponentProps<"legend">;
  const others = omit(local, "class");
  return (
    <QuestionnairePrimitive.Title
      data-slot="questionnaire-title"
      class={cn("cn-questionnaire-title font-heading text-pretty", local.class)}
      {...others}
    />
  );
};

const QuestionnaireDescription = <T extends ValidComponent = "p">(
  props: PolymorphicProps<T, ComponentProps<"p">>,
) => {
  const local = props as ComponentProps<"p">;
  const others = omit(local, "class");
  return (
    <QuestionnairePrimitive.Description
      data-slot="questionnaire-description"
      class={cn("cn-questionnaire-description text-pretty text-muted-foreground", local.class)}
      {...others}
    />
  );
};

const QuestionnaireChoices = <T extends ValidComponent = "div">(
  props: PolymorphicProps<T, ComponentProps<"div">>,
) => {
  const local = props as ComponentProps<"div">;
  const others = omit(local, "class");
  return (
    <QuestionnairePrimitive.Choices
      data-slot="questionnaire-choices"
      class={cn("cn-questionnaire-choices group/questionnaire-choices grid min-w-0", local.class)}
      {...others}
    />
  );
};

const QuestionnaireChoice: Component<
  ComponentProps<typeof QuestionnairePrimitive.Choice<"label">>
> = (props) => {
  const others = omit(props, "class", "children");
  return (
    <QuestionnairePrimitive.Choice
      data-slot="questionnaire-choice"
      class={cn(
        "cn-questionnaire-choice group/questionnaire-choice relative flex min-h-11 cursor-pointer items-start text-start transition-colors outline-none select-none",
        "data-disabled:pointer-events-none data-disabled:cursor-not-allowed data-disabled:opacity-50",
        props.class,
      )}
      {...others}
    >
      <QuestionnairePrimitive.ChoiceInput
        data-slot="questionnaire-choice-input"
        class="cn-questionnaire-choice-input absolute inset-0 z-10 size-full cursor-pointer opacity-0"
      />
      <span
        aria-hidden="true"
        data-slot="questionnaire-choice-indicator"
        class="cn-questionnaire-choice-indicator pointer-events-none relative flex shrink-0 items-center justify-center border group-data-[type=radio]/questionnaire-choice:rounded-full"
      >
        <span
          data-slot="questionnaire-choice-indicator-dot"
          class="cn-questionnaire-choice-indicator-dot hidden rounded-full group-data-[type=checkbox]/questionnaire-choice:hidden group-data-checked/questionnaire-choice:block"
        />
        <IconPlaceholder
          data-slot="questionnaire-choice-indicator-check"
          class="cn-questionnaire-choice-indicator-check hidden group-data-[type=radio]/questionnaire-choice:hidden group-data-checked/questionnaire-choice:block"
          lucide="check"
          tabler="check"
          ph="check"
          ri="check-line"
          hugeicons="tick-02"
        />
      </span>
      <QuestionnairePrimitive.ChoiceLabel
        data-slot="questionnaire-choice-label"
        class="cn-questionnaire-choice-label cn-questionnaire-choice-content flex min-w-0 flex-1 flex-col leading-snug"
      >
        {props.children}
      </QuestionnairePrimitive.ChoiceLabel>
      <QuestionnairePrimitive.ChoiceShortcut
        data-slot="questionnaire-choice-shortcut"
        class="cn-questionnaire-choice-shortcut cn-questionnaire-shortcut pointer-events-none ms-auto hidden shrink-0 group-data-[shortcut]/questionnaire-choice:inline-flex"
      />
    </QuestionnairePrimitive.Choice>
  );
};

const QuestionnaireChoiceDescription: Component<ComponentProps<"span">> = (props) => {
  const others = omit(props, "class");
  return (
    <span
      data-slot="questionnaire-choice-description"
      class={cn("cn-questionnaire-choice-description", props.class)}
      {...others}
    />
  );
};

const QuestionnaireInput: Component<
  ComponentProps<typeof QuestionnairePrimitive.Input<"input">>
> = (props) => {
  const others = omit(props, "class");
  return (
    <div
      data-slot="questionnaire-input-wrapper"
      class="cn-questionnaire-input-wrapper group/questionnaire-input relative min-w-0"
    >
      <QuestionnairePrimitive.Input
        data-slot="questionnaire-input"
        class={cn(
          "cn-questionnaire-input min-h-11 w-full min-w-0 transition-[color,box-shadow,background-color] outline-none disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 sm:min-h-0",
          "selection:bg-primary selection:text-primary-foreground placeholder:text-muted-foreground",
          props.class,
        )}
        {...others}
      />
    </div>
  );
};

const QuestionnaireError = <T extends ValidComponent = "p">(
  props: PolymorphicProps<T, ComponentProps<"p">>,
) => {
  const local = props as ComponentProps<"p">;
  const others = omit(local, "class");
  return (
    <QuestionnairePrimitive.Error
      data-slot="questionnaire-error"
      class={cn("cn-questionnaire-error text-destructive", local.class)}
      {...others}
    />
  );
};

const QuestionnaireActions: Component<ComponentProps<"div">> = (props) => {
  const others = omit(props, "class");
  return (
    <div
      data-slot="questionnaire-actions"
      class={cn(
        "cn-questionnaire-actions grid min-h-11 w-full grid-cols-[minmax(0,1fr)_auto_auto] items-center",
        props.class,
      )}
      {...others}
    />
  );
};

const QuestionnairePrevious: Component<
  ComponentProps<typeof QuestionnairePrimitive.Previous<"button">> & ButtonVariantProps
> = (props) => {
  const others = omit(props, "class", "size", "variant");
  const size = () => props.size ?? "default";
  const variant = () => props.variant ?? "outline";
  return (
    <QuestionnairePrimitive.Previous
      data-slot="questionnaire-previous"
      data-size={size()}
      data-variant={variant()}
      class={cn(
        buttonVariants({ size: size(), variant: variant() }),
        "cn-questionnaire-previous col-start-1 row-start-1 min-h-11 justify-self-start sm:min-h-0",
        props.class,
      )}
      {...others}
    />
  );
};

const QuestionnaireSkip: Component<
  ComponentProps<typeof QuestionnairePrimitive.Skip<"button">> & ButtonVariantProps
> = (props) => {
  const others = omit(props, "class", "size", "variant");
  const size = () => props.size ?? "default";
  const variant = () => props.variant ?? "outline";
  return (
    <QuestionnairePrimitive.Skip
      data-slot="questionnaire-skip"
      data-size={size()}
      data-variant={variant()}
      class={cn(
        buttonVariants({ size: size(), variant: variant() }),
        "cn-questionnaire-skip col-start-2 row-start-1 min-h-11 justify-self-end sm:min-h-0",
        props.class,
      )}
      {...others}
    />
  );
};

const QuestionnaireNext: Component<
  ComponentProps<typeof QuestionnairePrimitive.Next<"button">> & ButtonVariantProps
> = (props) => {
  const others = omit(props, "class", "size", "variant");
  const size = () => props.size ?? "default";
  const variant = () => props.variant ?? "default";
  return (
    <QuestionnairePrimitive.Next
      data-slot="questionnaire-next"
      data-size={size()}
      data-variant={variant()}
      class={cn(
        buttonVariants({ size: size(), variant: variant() }),
        "cn-questionnaire-next col-start-3 row-start-1 min-h-11 justify-self-end sm:min-h-0",
        props.class,
      )}
      {...others}
    />
  );
};

const QuestionnaireSubmit: Component<
  ComponentProps<typeof QuestionnairePrimitive.Submit<"button">> & ButtonVariantProps
> = (props) => {
  const others = omit(props, "class", "size", "variant");
  const size = () => props.size ?? "default";
  const variant = () => props.variant ?? "default";
  return (
    <QuestionnairePrimitive.Submit
      data-slot="questionnaire-submit"
      data-size={size()}
      data-variant={variant()}
      class={cn(
        buttonVariants({ size: size(), variant: variant() }),
        "cn-questionnaire-submit col-start-3 row-start-1 min-h-11 justify-self-end sm:min-h-0",
        props.class,
      )}
      {...others}
    />
  );
};

export {
  Questionnaire,
  QuestionnaireActions,
  QuestionnaireChoice,
  QuestionnaireChoiceDescription,
  QuestionnaireChoices,
  QuestionnaireDescription,
  QuestionnaireError,
  QuestionnaireInput,
  QuestionnaireItem,
  QuestionnaireNext,
  QuestionnairePrevious,
  QuestionnaireProgress,
  QuestionnaireSkip,
  QuestionnaireSubmit,
  QuestionnaireTitle,
};
