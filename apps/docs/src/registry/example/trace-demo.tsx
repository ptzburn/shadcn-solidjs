import { IconPlaceholder } from "~/registry/icons/icon-placeholder.tsx";
import { Bubble, BubbleContent } from "~/registry/ui/bubble.tsx";
import { Button } from "~/registry/ui/button.tsx";
import { CodeBlock, CodeBlockContent } from "~/registry/ui/code-block.tsx";
import { Message, MessageContent } from "~/registry/ui/message.tsx";
import { Spinner } from "~/registry/ui/spinner.tsx";
import {
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from "~/registry/ui/trace.tsx";
import { createSignal, For, onCleanup, Show } from "solid-js";

const question = "Why does pnpm install fail in CI?";

const reasoning =
  "CI installs with a frozen lockfile, so the install stops when package.json and pnpm-lock.yaml disagree. I should check what the last commit changed, then reproduce the install.";

const commands = [
  { command: "pnpm --version", output: "10.18.0", delayMs: 700 },
  {
    command: "git diff --stat HEAD~1 -- package.json pnpm-lock.yaml",
    output: " package.json | 2 +-\n 1 file changed, 1 insertion(+), 1 deletion(-)",
    delayMs: 900,
  },
  {
    command: "pnpm install --frozen-lockfile",
    output:
      'ERR_PNPM_OUTDATED_LOCKFILE  Cannot install with "frozen-lockfile" because pnpm-lock.yaml is not up to date with package.json',
    failed: true,
    delayMs: 1200,
  },
];

const sources = [
  { url: "https://pnpm.io/cli/install#--frozen-lockfile", title: "pnpm install | pnpm.io" },
  { url: "https://pnpm.io/continuous-integration", title: "Continuous Integration | pnpm.io" },
];

const answer =
  "The last commit bumped a version in package.json without updating pnpm-lock.yaml, so the frozen install fails. Run pnpm install locally and commit the lockfile.";

type ToolCall = { command: string; state: "running" | "done" | "error"; output?: string };

const finishedTools: ToolCall[] = commands.map((call) => ({
  command: call.command,
  state: call.failed ? "error" : "done",
  output: call.output,
}));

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

function RunningIcon() {
  return (
    <TraceIcon>
      <Spinner />
    </TraceIcon>
  );
}

function ThinkingRow(props: { text: string; running: boolean }) {
  const [open, setOpen] = createSignal<boolean>();

  const line = () => (
    <TraceLine status={props.running ? "running" : undefined}>
      <Show
        when={props.running}
        fallback={
          <TraceIcon>
            <IconPlaceholder
              lucide="circle-check"
              tabler="circle-check"
              ph="check-circle"
              ri="checkbox-circle-line"
              hugeicons="checkmark-circle-02"
            />
          </TraceIcon>
        }
      >
        <RunningIcon />
      </Show>
      <TraceTitle>{props.running ? "Thinking" : "Thought for 5s"}</TraceTitle>
    </TraceLine>
  );

  return (
    <Show when={props.text.length > 0} fallback={line()}>
      <TraceCollapsible open={open() ?? props.running} onOpenChange={setOpen}>
        <TraceCollapsibleTrigger>{line()}</TraceCollapsibleTrigger>
        <TraceCollapsibleContent class="whitespace-pre-wrap">{props.text}</TraceCollapsibleContent>
      </TraceCollapsible>
    </Show>
  );
}

function ToolRow(props: { call: ToolCall; defaultOpen?: boolean }) {
  const failed = () => props.call.state === "error";

  return (
    <Show
      when={props.call.state !== "running"}
      fallback={
        <TraceLine status="running">
          <RunningIcon />
          <TraceTitle>Running {props.call.command}</TraceTitle>
        </TraceLine>
      }
    >
      <TraceCollapsible defaultOpen={props.defaultOpen}>
        <TraceCollapsibleTrigger>
          <TraceLine status={failed() ? "error" : undefined}>
            <TraceIcon>
              <Show
                when={failed()}
                fallback={
                  <IconPlaceholder
                    lucide="circle-check"
                    tabler="circle-check"
                    ph="check-circle"
                    ri="checkbox-circle-line"
                    hugeicons="checkmark-circle-02"
                  />
                }
              >
                <IconPlaceholder
                  lucide="circle-alert"
                  tabler="alert-circle"
                  ph="warning-circle"
                  ri="error-warning-line"
                  hugeicons="alert-circle"
                />
              </Show>
            </TraceIcon>
            <TraceTitle>
              {failed() ? "Failed to run" : "Ran"} {props.call.command}
            </TraceTitle>
          </TraceLine>
        </TraceCollapsibleTrigger>
        <TraceCollapsibleContent>
          <CodeBlock size="sm" variant={failed() ? "destructive" : "default"}>
            <CodeBlockContent wrap class="max-h-64">
              {props.call.output}
            </CodeBlockContent>
          </CodeBlock>
        </TraceCollapsibleContent>
      </TraceCollapsible>
    </Show>
  );
}

function SourcesRow(props: { running: boolean }) {
  return (
    <TraceCollapsible>
      <TraceCollapsibleTrigger>
        <TraceLine status={props.running ? "running" : undefined}>
          <Show
            when={props.running}
            fallback={
              <TraceIcon>
                <IconPlaceholder
                  lucide="globe"
                  tabler="world"
                  ph="globe"
                  ri="global-line"
                  hugeicons="globe-02"
                />
              </TraceIcon>
            }
          >
            <RunningIcon />
          </Show>
          <TraceTitle>
            {props.running ? "Using" : "Used"} {sources.length} sources
          </TraceTitle>
        </TraceLine>
      </TraceCollapsibleTrigger>
      <TraceCollapsibleContent>
        <Trace>
          <For each={sources}>
            {(source) => (
              <a href={source.url} target="_blank" rel="noreferrer">
                <TraceLine>
                  <TraceIcon>
                    <IconPlaceholder
                      lucide="globe"
                      tabler="world"
                      ph="globe"
                      ri="global-line"
                      hugeicons="globe-02"
                    />
                  </TraceIcon>
                  <TraceTitle>
                    {source.title}
                    <span class="sr-only"> (opens in a new tab)</span>
                  </TraceTitle>
                  <TraceIcon>
                    <IconPlaceholder
                      lucide="arrow-up-right"
                      tabler="arrow-up-right"
                      ph="arrow-up-right"
                      ri="arrow-right-up-line"
                      hugeicons="arrow-up-right-01"
                    />
                  </TraceIcon>
                </TraceLine>
              </a>
            )}
          </For>
        </Trace>
      </TraceCollapsibleContent>
    </TraceCollapsible>
  );
}

export default function TraceDemo() {
  const [busy, setBusy] = createSignal(false);
  const [thinking, setThinking] = createSignal(false);
  const [thought, setThought] = createSignal(reasoning);
  const [tools, setTools] = createSignal<ToolCall[]>(finishedTools);
  const [showSources, setShowSources] = createSignal(true);
  const [reply, setReply] = createSignal(answer);
  let stop: (() => void) | undefined;

  const replay = () => {
    stop?.();
    setBusy(true);
    setThought("");
    setTools([]);
    setShowSources(false);
    setReply("");
    setThinking(true);
    stop = play(
      [
        ...streamWords(reasoning, 40, setThought),
        { delayMs: 20, run: () => setThinking(false) },
        ...commands.flatMap((call, index) => [
          {
            delayMs: 20,
            run: () =>
              setTools((list) => [...list, { command: call.command, state: "running" as const }]),
          },
          {
            delayMs: call.delayMs,
            run: () =>
              setTools((list) =>
                list.map((tool, position) => (position === index ? finishedTools[index]! : tool)),
              ),
          },
        ]),
        { delayMs: 20, run: () => setShowSources(true) },
        { delayMs: 1000, run: () => {} },
        ...streamWords(answer, 20, setReply),
      ],
      () => setBusy(false),
    );
  };

  onCleanup(() => stop?.());

  return (
    <div class="flex min-h-72 w-full max-w-sm flex-col gap-4 py-6 text-sm">
      <Message align="end">
        <MessageContent>
          <Bubble align="end" variant="muted">
            <BubbleContent>{question}</BubbleContent>
          </Bubble>
        </MessageContent>
      </Message>
      <Message>
        <MessageContent class="gap-4">
          <Trace>
            <ThinkingRow text={thought()} running={thinking()} />
            <For each={tools()} keyed={false}>
              {(call, index) => <ToolRow call={call()} defaultOpen={index === 2} />}
            </For>
            <Show when={showSources()}>
              <SourcesRow running={busy() && reply().length === 0} />
            </Show>
          </Trace>
          <Show when={reply()}>
            <p>{reply()}</p>
          </Show>
        </MessageContent>
      </Message>
      <Show when={!busy()}>
        <Button variant="outline" size="sm" class="mt-auto self-start" onClick={replay}>
          Replay
        </Button>
      </Show>
    </div>
  );
}
