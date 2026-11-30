import type * as CollapsiblePrimitive from "@kobalte/core/collapsible";
import type { PolymorphicProps } from "@kobalte/core/polymorphic";
import type { ComponentProps, JSX, ValidComponent } from "@solidjs/web";
import { cn } from "~/lib/utils.ts";
import { IconPlaceholder } from "~/registry/icons/icon-placeholder.tsx";
import type { Component } from "solid-js";
import { omit } from "solid-js";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "./collapsible.tsx";

const Trace: Component<ComponentProps<"div">> = (props) => {
  const others = omit(props, "class");
  return (
    <div
      data-slot="trace"
      class={cn(
        "cn-trace flex w-full min-w-0 flex-col *:has-[>[data-slot=trace-line]]:flex *:has-[>[data-slot=trace-line]]:w-fit *:has-[>[data-slot=trace-line]]:max-w-full *:has-[>[data-slot=trace-line]]:min-w-0 *:has-[>[data-slot=trace-line]]:text-left *:has-[>[data-slot=trace-line]]:outline-none",
        props.class,
      )}
      {...others}
    />
  );
};

type TraceLineProps = ComponentProps<"span"> & {
  status?: "running" | "error" | "pending";
};

const TraceLine: Component<TraceLineProps> = (props) => {
  const others = omit(props, "class", "status");
  return (
    <span
      data-slot="trace-line"
      data-status={props.status}
      class={cn(
        "cn-trace-line flex w-fit max-w-full min-w-0 items-center text-muted-foreground transition-colors in-[a,button]:cursor-pointer in-[a:hover,button:hover]:text-foreground data-[status=error]:text-destructive data-[status=error]:in-[a:hover,button:hover]:text-destructive data-[status=pending]:opacity-60 data-[status=running]:*:data-[slot=trace-title]:shimmer",
        props.class,
      )}
      {...others}
    />
  );
};

const TraceIcon: Component<ComponentProps<"span">> = (props) => {
  const others = omit(props, "class");
  return (
    <span
      data-slot="trace-icon"
      aria-hidden="true"
      class={cn(
        "cn-trace-icon flex shrink-0 items-center justify-center [&_svg]:pointer-events-none",
        props.class,
      )}
      {...others}
    />
  );
};

const TraceTitle: Component<ComponentProps<"span">> = (props) => {
  const others = omit(props, "class");
  return (
    <span
      data-slot="trace-title"
      class={cn("cn-trace-title min-w-0 truncate motion-reduce:shimmer-none", props.class)}
      {...others}
    />
  );
};

const TraceDescription: Component<ComponentProps<"span">> = (props) => {
  const others = omit(props, "class");
  return (
    <span
      data-slot="trace-description"
      class={cn("cn-trace-description shrink-0 text-muted-foreground/70 tabular-nums", props.class)}
      {...others}
    />
  );
};

type TraceCollapsibleProps<T extends ValidComponent = "div"> =
  CollapsiblePrimitive.CollapsibleRootProps<T> & {
    class?: string | undefined;
    children?: JSX.Element;
  };

const TraceCollapsible = <T extends ValidComponent = "div">(
  props: PolymorphicProps<T, TraceCollapsibleProps<T>>,
) => {
  const local = props as TraceCollapsibleProps;
  const others = omit(local, "class");
  return (
    <Collapsible
      data-slot="trace-collapsible"
      class={cn("cn-trace-collapsible flex w-full min-w-0 flex-col", local.class)}
      {...others}
    />
  );
};

type TraceCollapsibleTriggerProps<T extends ValidComponent = "button"> =
  CollapsiblePrimitive.CollapsibleTriggerProps<T> & {
    class?: string | undefined;
    children?: JSX.Element;
  };

const TraceCollapsibleTrigger = <T extends ValidComponent = "button">(
  props: PolymorphicProps<T, TraceCollapsibleTriggerProps<T>>,
) => {
  const local = props as TraceCollapsibleTriggerProps;
  const others = omit(local, "class", "children");
  return (
    <CollapsibleTrigger
      data-slot="trace-collapsible-trigger"
      class={cn(
        "cn-trace-collapsible-trigger group/trace-collapsible-trigger flex w-fit max-w-full min-w-0 cursor-pointer items-center text-left text-muted-foreground transition-colors outline-none hover:text-foreground has-[[data-status=error]]:text-destructive",
        local.class,
      )}
      {...others}
    >
      {local.children}
      <TraceIcon class="transition-transform group-aria-expanded/trace-collapsible-trigger:rotate-90">
        <IconPlaceholder
          lucide="chevron-right"
          tabler="chevron-right"
          ph="caret-right"
          ri="arrow-right-s-line"
          hugeicons="arrow-right-01"
        />
      </TraceIcon>
    </CollapsibleTrigger>
  );
};

type TraceCollapsibleContentProps<T extends ValidComponent = "div"> =
  CollapsiblePrimitive.CollapsibleContentProps<T> & {
    class?: string | undefined;
    children?: JSX.Element;
  };

const TraceCollapsibleContent = <T extends ValidComponent = "div">(
  props: PolymorphicProps<T, TraceCollapsibleContentProps<T>>,
) => {
  const local = props as TraceCollapsibleContentProps;
  const others = omit(local, "class", "children");
  return (
    <CollapsibleContent
      data-slot="trace-collapsible-content"
      class="cn-trace-collapsible-content min-w-0 overflow-hidden transition-[visibility] data-closed:invisible data-closed:h-0 data-closed:animate-collapsible-up data-expanded:animate-collapsible-down"
      {...others}
    >
      <div
        data-slot="trace-collapsible-content-inner"
        class={cn(
          "cn-trace-collapsible-content-inner min-w-0 wrap-break-word text-muted-foreground",
          local.class,
        )}
      >
        {local.children}
      </div>
    </CollapsibleContent>
  );
};

export type { TraceLineProps };
export {
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceDescription,
  TraceIcon,
  TraceLine,
  TraceTitle,
};
