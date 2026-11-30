import { createChat, createChatSession, getMessageText } from "~/lib/ai.ts";
import { HighlightedLine, useHighlightedCode } from "~/lib/hooks/use-highlighted-code.tsx";
import { Bubble, BubbleContent } from "~/registry/ui/bubble.tsx";
import { Button } from "~/registry/ui/button.tsx";
import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockHeader,
  CodeBlockLine,
  CodeBlockTitle,
} from "~/registry/ui/code-block.tsx";
import { Message, MessageContent } from "~/registry/ui/message.tsx";
import { createMemo, For, Match, Show, Switch } from "solid-js";

type MarkdownPart =
  | { type: "prose"; text: string }
  | { type: "code"; lang: string; code: string; complete: boolean };

function splitFences(text: string): MarkdownPart[] {
  const parts: MarkdownPart[] = [];
  let prose: string[] = [];
  let fence: { lang: string; lines: string[] } | null = null;

  const flushProse = () => {
    const value = prose.join("\n").trim();
    if (value) {
      parts.push({ type: "prose", text: value });
    }
    prose = [];
  };

  for (const line of text.split("\n")) {
    if (fence) {
      if (/^```\s*$/.test(line)) {
        parts.push({
          type: "code",
          lang: fence.lang,
          code: fence.lines.join("\n"),
          complete: true,
        });
        fence = null;
      } else {
        fence.lines.push(line);
      }
      continue;
    }

    const open = /^```(\S*)/.exec(line);
    if (open) {
      flushProse();
      fence = { lang: open[1] ?? "", lines: [] };
    } else {
      prose.push(line);
    }
  }

  if (fence) {
    parts.push({ type: "code", lang: fence.lang, code: fence.lines.join("\n"), complete: false });
  } else {
    flushProse();
  }

  return parts;
}

const response = `Wrap the value in a \`createDebounced\` helper. It returns the latest value once it stops changing for \`delay\` milliseconds.

\`\`\`tsx
export function createDebounced<T>(value: Accessor<T>, delay = 300) {
  const [debounced, setDebounced] = createSignal(value());

  createEffect(value, (next) => {
    const timeout = setTimeout(() => setDebounced(() => next), delay);
    return () => clearTimeout(timeout);
  });

  return debounced;
}
\`\`\`

Pass the debounced value to your fetch instead of the raw input.`;

const chat = createChat().user("How do I debounce a search input in Solid?").assistant(response);

const transcript = chat.get();
const [question] = chat.get(1);
const transport = chat.transport({ delayMs: 30 });

function MarkdownCodeBlock(props: { code: string; language: string; complete: boolean }) {
  const lines = useHighlightedCode(
    () => props.code,
    () => props.language,
  );

  return (
    <CodeBlock data-streaming={!props.complete || undefined}>
      <CodeBlockHeader>
        <CodeBlockTitle>{props.language || "text"}</CodeBlockTitle>
        <CodeBlockActions>
          <CodeBlockCopyButton value={props.code} disabled={!props.complete} />
        </CodeBlockActions>
      </CodeBlockHeader>
      <CodeBlockContent>
        <For each={lines()}>
          {(line) => (
            <CodeBlockLine>
              <HighlightedLine line={line} />
            </CodeBlockLine>
          )}
        </For>
      </CodeBlockContent>
    </CodeBlock>
  );
}

function Prose(props: { text: string }) {
  return (
    <For each={props.text.split(/\n{2,}/)}>
      {(paragraph) => (
        <p>
          <For each={paragraph.split(/(`[^`]+`)/)}>
            {(segment) => (
              <Show when={/^`[^`]+`$/.test(segment)} fallback={segment}>
                <code class="rounded-sm bg-muted px-1 py-0.5 font-mono text-[0.9em]">
                  {segment.slice(1, -1)}
                </code>
              </Show>
            )}
          </For>
        </p>
      )}
    </For>
  );
}

function Markdown(props: { text: string }) {
  const parts = createMemo(() => splitFences(props.text));

  return (
    <For each={parts()} keyed={false}>
      {(part) => (
        <Switch>
          <Match when={part().type === "prose" && (part() as { text: string })}>
            {(prose) => <Prose text={prose().text} />}
          </Match>
          <Match
            when={
              part().type === "code" &&
              (part() as { lang: string; code: string; complete: boolean })
            }
          >
            {(code) => (
              <MarkdownCodeBlock
                code={code().code}
                language={code().lang}
                complete={code().complete}
              />
            )}
          </Match>
        </Switch>
      )}
    </For>
  );
}

export default function CodeBlockMarkdown() {
  const session = createChatSession({ messages: transcript, transport });
  const busy = () => session.status() !== "ready";

  return (
    <div class="flex min-h-112 w-full max-w-md flex-col gap-4 py-6 text-sm">
      <For each={session.messages}>
        {(message) => (
          <Show
            when={message.role === "user"}
            fallback={
              <Message>
                <MessageContent class="gap-3">
                  <Markdown text={getMessageText(message)} />
                </MessageContent>
              </Message>
            }
          >
            <Message align="end">
              <MessageContent>
                <Bubble align="end" variant="muted">
                  <BubbleContent>{getMessageText(message)}</BubbleContent>
                </Bubble>
              </MessageContent>
            </Message>
          </Show>
        )}
      </For>
      <Show when={!busy()}>
        <Button
          variant="outline"
          size="sm"
          class="mt-auto self-start"
          onClick={() => {
            session.setMessages([]);
            if (question) {
              session.sendMessage(question);
            }
          }}
        >
          Replay
        </Button>
      </Show>
    </div>
  );
}

export { splitFences };
