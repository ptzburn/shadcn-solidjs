import { HighlightedLine, useHighlightedCode } from "~/lib/hooks/use-highlighted-code.tsx";
import { IconPlaceholder } from "~/registry/icons/icon-placeholder.tsx";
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
import { createEffect, createMemo, createSignal, For, Show } from "solid-js";

type Block = {
  title?: string;
  language: string;
  code: string;
  lineNumbers?: boolean;
  highlight?: number[];
  diff?: boolean;
};

const blocks: Block[] = [
  {
    title: "src/lib/debounce.ts",
    language: "ts",
    lineNumbers: true,
    code: `export function createDebounced<T>(value: Accessor<T>, delay = 300) {
  const [debounced, setDebounced] = createSignal(value());

  createEffect(value, (next) => {
    const timeout = setTimeout(() => setDebounced(() => next), delay);
    return () => clearTimeout(timeout);
  });

  return debounced;
}`,
  },
  {
    language: "bash",
    code: "pnpm dlx shadcn@latest add code-block",
  },
  {
    title: "src/components/search.tsx",
    language: "tsx",
    lineNumbers: true,
    diff: true,
    code: ` export function Search() {
   const [query, setQuery] = createSignal("");
-  const results = createSearch(query);
+  const debounced = createDebounced(query, 300);
+  const results = createSearch(debounced);

   return <SearchResults results={results()} />;
 }`,
  },
  {
    title: "src/routes/api/chat.ts",
    language: "ts",
    lineNumbers: true,
    highlight: [5, 6, 7, 8],
    code: `import { streamText } from "ai";

export async function POST(event: APIEvent) {
  const { messages } = await event.request.json();

  const result = streamText({
    model: "anthropic/claude-sonnet-4.5",
    messages,
  });

  return result.toUIMessageStreamResponse();
}`,
  },
  {
    title: ".env",
    language: "bash",
    code: "AI_GATEWAY_API_KEY=your-api-key",
  },
];

const offsets = blocks.map((_, index) =>
  blocks.slice(0, index).reduce((total, block) => total + block.code.length, 0),
);
const total = blocks.reduce((sum, block) => sum + block.code.length, 0);

function StreamingBlock(props: { block: Block; code: string }) {
  const rows = createMemo(() => props.code.split("\n"));
  const source = createMemo(() =>
    props.block.diff
      ? rows()
          .map((row) => row.slice(1))
          .join("\n")
      : props.code,
  );
  const lines = useHighlightedCode(source, () => props.block.language);

  const variant = (index: number) => {
    if (props.block.diff) {
      const row = rows()[index];
      if (row?.startsWith("+")) return "added";
      if (row?.startsWith("-")) return "removed";
      return "default";
    }
    return props.block.highlight?.includes(index) ? "highlighted" : "default";
  };

  return (
    <CodeBlock>
      <Show when={props.block.title}>
        {(title) => (
          <CodeBlockHeader>
            <CodeBlockTitle>{title()}</CodeBlockTitle>
            <CodeBlockActions>
              <CodeBlockCopyButton
                value={source()}
                disabled={props.code.length < props.block.code.length}
              />
            </CodeBlockActions>
          </CodeBlockHeader>
        )}
      </Show>
      <CodeBlockContent lineNumbers={props.block.lineNumbers}>
        <For each={lines()}>
          {(line, index) => (
            <CodeBlockLine variant={variant(index())}>
              <HighlightedLine line={line} />
            </CodeBlockLine>
          )}
        </For>
      </CodeBlockContent>
    </CodeBlock>
  );
}

export default function CodeBlockStreaming() {
  const [length, setLength] = createSignal(total);

  createEffect(length, (current) => {
    if (current >= total) {
      return;
    }
    const timeout = setTimeout(() => setLength(current + 3), 16);
    return () => clearTimeout(timeout);
  });

  return (
    <div class="flex w-full max-w-md flex-col gap-4">
      <For each={blocks}>
        {(block, index) => (
          <Show when={length() > offsets[index()]!}>
            <StreamingBlock
              block={block}
              code={block.code.slice(0, length() - offsets[index()]!)}
            />
          </Show>
        )}
      </For>
      <Button
        variant="outline"
        size="sm"
        class="self-start"
        disabled={length() < total}
        onClick={() => setLength(0)}
      >
        <IconPlaceholder
          lucide="rotate-ccw"
          tabler="rotate"
          ph="arrow-counter-clockwise"
          ri="refresh-line"
          hugeicons="reload"
        />
        Replay
      </Button>
    </div>
  );
}
