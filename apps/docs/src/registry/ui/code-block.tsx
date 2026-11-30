import type { ComponentProps, JSX } from "@solidjs/web";
import { cn } from "~/lib/utils.ts";
import { IconPlaceholder } from "~/registry/icons/icon-placeholder.tsx";
import type { VariantProps } from "class-variance-authority";
import { cva } from "class-variance-authority";
import type { Component } from "solid-js";
import { children, createEffect, createSignal, For, omit, Show } from "solid-js";
import type { ButtonProps } from "./button.tsx";
import { Button } from "./button.tsx";

const codeBlockVariants = cva(
  "cn-code-block group/code-block relative flex w-full min-w-0 flex-col overflow-hidden",
  {
    variants: {
      variant: {
        default: "cn-code-block-variant-default",
        destructive: "cn-code-block-variant-destructive",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

type CodeBlockProps = ComponentProps<"div"> &
  VariantProps<typeof codeBlockVariants> & { size?: "default" | "sm" };

const CodeBlock: Component<CodeBlockProps> = (props) => {
  const others = omit(props, "class", "variant", "size");
  return (
    <div
      data-slot="code-block"
      data-variant={props.variant ?? "default"}
      data-size={props.size ?? "default"}
      class={cn(codeBlockVariants({ variant: props.variant }), props.class)}
      {...others}
    />
  );
};

const CodeBlockHeader: Component<ComponentProps<"div">> = (props) => {
  const others = omit(props, "class");
  return (
    <div
      data-slot="code-block-header"
      class={cn(
        "cn-code-block-header flex min-w-0 shrink-0 items-center *:has-[>[data-slot=code-block-title]]:min-w-0",
        props.class,
      )}
      {...others}
    />
  );
};

const CodeBlockTitle: Component<ComponentProps<"div">> = (props) => {
  const others = omit(props, "class");
  return (
    <div
      data-slot="code-block-title"
      class={cn(
        "cn-code-block-title min-w-0 truncate [&_svg]:pointer-events-none [&_svg]:inline-block [&_svg]:align-middle",
        props.class,
      )}
      {...others}
    />
  );
};

const CodeBlockActions: Component<ComponentProps<"div">> = (props) => {
  const others = omit(props, "class");
  return (
    <div
      data-slot="code-block-actions"
      class={cn(
        "cn-code-block-actions ms-auto flex shrink-0 items-center [[data-slot=code-block]>&]:absolute [[data-slot=code-block]>&]:z-10 [[data-slot=code-block]>&]:opacity-0 [[data-slot=code-block]>&]:transition-opacity [[data-slot=code-block]>&]:group-focus-within/code-block:opacity-100 [[data-slot=code-block]>&]:group-hover/code-block:opacity-100 [[data-slot=code-block]>&]:pointer-coarse:opacity-100",
        props.class,
      )}
      {...others}
    />
  );
};

type CodeBlockCopyButtonProps = ButtonProps & {
  value: string;
  onClick?: JSX.EventHandler<HTMLButtonElement, MouseEvent>;
};

const CodeBlockCopyButton: Component<CodeBlockCopyButtonProps> = (props) => {
  const others = omit(props, "value", "variant", "size", "class", "onClick");
  const [copied, setCopied] = createSignal(false);

  createEffect(copied, (isCopied) => {
    if (!isCopied) {
      return;
    }
    const timeout = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timeout);
  });

  return (
    <>
      <Button
        data-slot="code-block-copy-button"
        data-copied={copied() || undefined}
        variant={props.variant ?? "ghost"}
        size={props.size ?? "icon-xs"}
        aria-label={copied() ? "Copied" : "Copy"}
        class={cn("cn-code-block-copy-button", props.class)}
        onClick={(event: MouseEvent & { currentTarget: HTMLButtonElement; target: Element }) => {
          props.onClick?.(event);
          navigator.clipboard
            .writeText(props.value)
            .then(() => setCopied(true))
            .catch(() => {});
        }}
        {...others}
      >
        <Show
          when={copied()}
          fallback={
            <IconPlaceholder
              lucide="copy"
              tabler="copy"
              ph="copy"
              ri="file-copy-line"
              hugeicons="copy-01"
            />
          }
        >
          <IconPlaceholder
            lucide="check"
            tabler="check"
            ph="check"
            ri="check-line"
            hugeicons="tick-02"
          />
        </Show>
      </Button>
      <span aria-live="polite" class="sr-only">
        {copied() ? "Copied" : ""}
      </span>
    </>
  );
};

const splitLines = (value: string): string[] => value.replace(/\n$/, "").split("\n");

type CodeBlockContentProps = ComponentProps<"pre"> & {
  wrap?: boolean;
  lineNumbers?: boolean;
  startLine?: number;
};

const CodeBlockContent: Component<CodeBlockContentProps> = (props) => {
  const others = omit(props, "class", "children", "style", "wrap", "lineNumbers", "startLine");
  const content = children(() => props.children);
  const style = () => {
    const counterReset = `line ${(props.startLine ?? 1) - 1}`;
    return typeof props.style === "string"
      ? `counter-reset: ${counterReset}; ${props.style}`
      : { "counter-reset": counterReset, ...props.style };
  };
  return (
    <pre
      data-slot="code-block-content"
      data-wrap={props.wrap || undefined}
      data-numbered={props.lineNumbers || undefined}
      dir="ltr"
      tabindex={0}
      style={style()}
      class={cn(
        "cn-code-block-content min-h-0 min-w-0 scroll-fade-x scrollbar-thin overflow-auto text-start font-mono outline-none data-wrap:scroll-fade-y data-wrap:wrap-break-word data-wrap:whitespace-pre-wrap",
        props.class,
      )}
      {...others}
    >
      <code
        data-slot="code-block-code"
        class="cn-code-block-code grid min-h-lh min-w-max content-start in-data-numbered:grid-cols-[auto_1fr] in-data-wrap:min-w-0"
      >
        <Show when={props.lineNumbers && typeof content() === "string"} fallback={content()}>
          <For each={splitLines(content() as string)}>
            {(line) => <CodeBlockLine>{line}</CodeBlockLine>}
          </For>
        </Show>
      </code>
    </pre>
  );
};

const codeBlockLineVariants = cva(
  "cn-code-block-line relative block min-h-lh after:absolute after:top-0 after:select-none in-data-numbered:col-span-2 in-data-numbered:grid in-data-numbered:grid-cols-subgrid in-data-numbered:[counter-increment:line] in-data-numbered:before:content-[counter(line)] in-data-numbered:before:select-none in-data-numbered:supports-[content:counter(line)_/_'']:before:content-[counter(line)_/_'']",
  {
    variants: {
      variant: {
        default: "cn-code-block-line-variant-default",
        added: "cn-code-block-line-variant-added",
        removed: "cn-code-block-line-variant-removed",
        highlighted: "cn-code-block-line-variant-highlighted",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

type CodeBlockLineProps = ComponentProps<"span"> & VariantProps<typeof codeBlockLineVariants>;

const isEmpty = (children: unknown) =>
  children === undefined ||
  children === null ||
  children === "" ||
  (Array.isArray(children) && children.length === 0);

const CodeBlockLine: Component<CodeBlockLineProps> = (props) => {
  const others = omit(props, "class", "variant", "children");
  const content = children(() => props.children);
  return (
    <span
      data-slot="code-block-line"
      data-variant={props.variant ?? "default"}
      class={cn(codeBlockLineVariants({ variant: props.variant }), props.class)}
      {...others}
    >
      <span data-slot="code-block-line-content" class="min-w-0">
        {isEmpty(content()) ? "\n" : content()}
      </span>
    </span>
  );
};

const CodeBlockFooter: Component<ComponentProps<"div">> = (props) => {
  const others = omit(props, "class");
  return (
    <div
      data-slot="code-block-footer"
      class={cn("cn-code-block-footer flex min-w-0 shrink-0 items-center", props.class)}
      {...others}
    />
  );
};

export type { CodeBlockContentProps, CodeBlockLineProps, CodeBlockProps };
export {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockFooter,
  CodeBlockHeader,
  CodeBlockLine,
  codeBlockLineVariants,
  CodeBlockTitle,
  codeBlockVariants,
  splitLines,
};
