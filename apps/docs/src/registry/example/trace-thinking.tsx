import { Bubble, BubbleContent } from "~/registry/ui/bubble.tsx";
import { Button } from "~/registry/ui/button.tsx";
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
import { createSignal, onCleanup, Show } from "solid-js";

const question = "Why is the checkout deploy so slow?";

const reasoning =
  "The build log shows install and compile finish in under a minute. Image optimization takes almost four, and it reruns on every deploy because the cache key includes the commit hash.";

const answer =
  "Image optimization is the bottleneck. Key its cache on the lockfile and the image directory instead of the commit hash.";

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

function ThinkingTrace(props: { text: string; running: boolean }) {
  const [open, setOpen] = createSignal<boolean>();

  const line = () => (
    <TraceLine status={props.running ? "running" : undefined}>
      <TraceIcon>
        <IconPlaceholder
          lucide="brain"
          tabler="brain"
          ph="brain"
          ri="brain-line"
          hugeicons="brain"
        />
      </TraceIcon>
      <TraceTitle>{props.running ? "Thinking" : "Thought"}</TraceTitle>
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

export default function TraceThinking() {
  const [phase, setPhase] = createSignal<"idle" | "running" | "done">("idle");
  const [thinking, setThinking] = createSignal(false);
  const [thought, setThought] = createSignal("");
  const [reply, setReply] = createSignal("");
  let stop: (() => void) | undefined;

  const send = () => {
    setPhase("running");
    setThinking(true);
    stop = play(
      [
        ...streamWords(reasoning, 60, setThought),
        { delayMs: 400, run: () => setThinking(false) },
        ...streamWords(answer, 20, setReply),
      ],
      () => setPhase("done"),
    );
  };

  const reset = () => {
    stop?.();
    setThought("");
    setReply("");
    setThinking(false);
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
            <Trace>
              <ThinkingTrace text={thought()} running={thinking()} />
            </Trace>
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
