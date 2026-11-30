import { Bubble, BubbleContent } from "~/registry/ui/bubble.tsx";
import { Button } from "~/registry/ui/button.tsx";
import { CodeBlock, CodeBlockContent } from "~/registry/ui/code-block.tsx";
import { IconPlaceholder } from "~/registry/icons/icon-placeholder.tsx";
import { Message, MessageContent } from "~/registry/ui/message.tsx";
import {
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from "~/registry/ui/trace.tsx";
import { createSignal, For, Match, onCleanup, Show, Switch } from "solid-js";

const question = "Which package managers are installed?";

const answer = "Node 24 and npm 11 are installed. pnpm is not.";

type ToolCall = {
  command: string;
  state: "running" | "done" | "error";
  output?: string;
};

const calls: { command: string; output: string; failed?: boolean }[] = [
  { command: "node --version", output: "v24.18.0" },
  { command: "npm --version", output: "11.6.2" },
  { command: "pnpm --version", output: "command not found: pnpm", failed: true },
];

function streamWords(text: string, delayMs: number, onText: (value: string) => void) {
  const words = text.match(/\S+\s*/g) ?? [text];
  return words.map((_, index) => ({
    delayMs,
    run: () => onText(words.slice(0, index + 1).join("")),
  }));
}

function play(steps: { delayMs: number; run: () => void }[], onDone: () => void) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  let index = 0;
  const next = () => {
    const step = steps[index++];
    if (!step) {
      onDone();
      return;
    }
    timer = setTimeout(() => {
      step.run();
      next();
    }, step.delayMs);
  };
  next();
  return () => clearTimeout(timer);
}

function ToolTrace(props: { call: ToolCall }) {
  const icon = () => (
    <TraceIcon>
      <IconPlaceholder
        lucide="terminal"
        tabler="terminal"
        ph="terminal"
        ri="terminal-line"
        hugeicons="computer-terminal-01"
      />
    </TraceIcon>
  );

  return (
    <Switch>
      <Match when={props.call.state === "running"}>
        <TraceLine status="running">
          {icon()}
          <TraceTitle>Running {props.call.command}</TraceTitle>
        </TraceLine>
      </Match>
      <Match when={props.call.state !== "running"}>
        <TraceCollapsible>
          <TraceCollapsibleTrigger>
            <TraceLine status={props.call.state === "error" ? "error" : undefined}>
              {icon()}
              <TraceTitle>
                {props.call.state === "error" ? "Failed to run" : "Ran"} {props.call.command}
              </TraceTitle>
            </TraceLine>
          </TraceCollapsibleTrigger>
          <TraceCollapsibleContent>
            <CodeBlock size="sm">
              <CodeBlockContent wrap class="max-h-64">
                {props.call.output}
              </CodeBlockContent>
            </CodeBlock>
          </TraceCollapsibleContent>
        </TraceCollapsible>
      </Match>
    </Switch>
  );
}

export default function TraceToolCalls() {
  const [phase, setPhase] = createSignal<"idle" | "running" | "done">("idle");
  const [tools, setTools] = createSignal<ToolCall[]>([]);
  const [reply, setReply] = createSignal("");
  let stop: (() => void) | undefined;

  const send = () => {
    setPhase("running");
    stop = play(
      [
        ...calls.flatMap((call, index) => [
          {
            delayMs: 20,
            run: () =>
              setTools((list) => [...list, { command: call.command, state: "running" as const }]),
          },
          {
            delayMs: 900,
            run: () =>
              setTools((list) =>
                list.map((tool, position) =>
                  position === index
                    ? {
                        ...tool,
                        state: call.failed ? ("error" as const) : ("done" as const),
                        output: call.output,
                      }
                    : tool,
                ),
              ),
          },
        ]),
        ...streamWords(answer, 20, setReply),
      ],
      () => setPhase("done"),
    );
  };

  const reset = () => {
    stop?.();
    setTools([]);
    setReply("");
    setPhase("idle");
  };

  onCleanup(() => stop?.());

  return (
    <div class="flex min-h-72 w-full max-w-sm flex-col gap-4 py-6 text-sm">
      <Show when={phase() !== "idle"}>
        <Message align="end">
          <MessageContent>
            <Bubble align="end" variant="muted">
              <BubbleContent>{question}</BubbleContent>
            </Bubble>
          </MessageContent>
        </Message>
        <Message>
          <MessageContent class="gap-4">
            <Show when={tools().length > 0}>
              <Trace>
                <For each={tools()} keyed={false}>
                  {(call) => <ToolTrace call={call()} />}
                </For>
              </Trace>
            </Show>
            <Show when={reply()}>
              <p>{reply()}</p>
            </Show>
          </MessageContent>
        </Message>
      </Show>
      <Show when={phase() !== "running"}>
        <Button
          variant="outline"
          size="sm"
          class="mt-auto self-start"
          onClick={() => (phase() === "idle" ? send() : reset())}
        >
          {phase() === "idle" ? "Send message" : "Reset"}
        </Button>
      </Show>
    </div>
  );
}
