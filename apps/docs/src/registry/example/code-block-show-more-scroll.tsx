import { HighlightedLine, useHighlightedCode } from "~/lib/hooks/use-highlighted-code.tsx";
import { IconPlaceholder } from "~/registry/icons/icon-placeholder.tsx";
import { Button } from "~/registry/ui/button.tsx";
import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockFooter,
  CodeBlockHeader,
  CodeBlockLine,
  CodeBlockTitle,
} from "~/registry/ui/code-block.tsx";
import { createSignal, createUniqueId, For } from "solid-js";

const code = `import { createSignal, For } from "solid-js";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { useChat } from "~/lib/chat";

export function Chat() {
  const [input, setInput] = createSignal("");
  const chat = useChat();

  return (
    <div class="flex flex-col gap-4">
      <For each={chat.messages}>
        {(message) => (
          <div>
            <For each={message.parts}>
              {(part) => (part.type === "text" ? <p>{part.text}</p> : null)}
            </For>
          </div>
        )}
      </For>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          chat.sendMessage({ text: input() });
          setInput("");
        }}
      >
        <Input value={input()} onInput={(event) => setInput(event.currentTarget.value)} />
        <Button disabled={chat.status() !== "ready"}>Send</Button>
      </form>
    </div>
  );
}`;

export default function CodeBlockShowMoreScroll() {
  const [expanded, setExpanded] = createSignal(false);
  const lines = useHighlightedCode(
    () => code,
    () => "tsx",
  );
  const id = createUniqueId();

  return (
    <div class="w-full max-w-md">
      <CodeBlock>
        <CodeBlockHeader>
          <CodeBlockTitle>src/components/chat.tsx</CodeBlockTitle>
          <CodeBlockActions>
            <CodeBlockCopyButton value={code} />
          </CodeBlockActions>
        </CodeBlockHeader>
        <CodeBlockContent
          id={id}
          lineNumbers
          class={expanded() ? "max-h-96 scroll-fade-y" : "max-h-64 scroll-fade-y overflow-y-hidden"}
        >
          <For each={lines()}>
            {(line) => (
              <CodeBlockLine>
                <HighlightedLine line={line} />
              </CodeBlockLine>
            )}
          </For>
        </CodeBlockContent>
        <CodeBlockFooter class="justify-center">
          <Button
            variant="ghost"
            size="xs"
            aria-expanded={expanded() ? "true" : "false"}
            aria-controls={id}
            onClick={() => {
              setExpanded(!expanded());
            }}
          >
            <IconPlaceholder
              lucide="chevron-down"
              tabler="chevron-down"
              ph="caret-down"
              ri="arrow-down-s-line"
              hugeicons="arrow-down-01"
              class="transition-transform in-aria-expanded:rotate-180"
            />
            {expanded() ? "Show less" : "Show more"}
          </Button>
        </CodeBlockFooter>
      </CodeBlock>
    </div>
  );
}
