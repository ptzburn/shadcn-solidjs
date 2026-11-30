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
import { createSignal, For } from "solid-js";

const code = `import { streamText } from "ai";

export async function POST(event: APIEvent) {
  const { messages } = await event.request.json();

  const result = streamText({
    model: "anthropic/claude-sonnet-4.5",
    system: "You are a helpful assistant. Answer in one short paragraph.",
    messages,
  });

  return result.toUIMessageStreamResponse();
}`;

function download(value: string, filename: string) {
  const url = URL.createObjectURL(new Blob([value], { type: "text/plain" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export default function CodeBlockDemo() {
  const [wrap, setWrap] = createSignal(false);
  const lines = useHighlightedCode(
    () => code,
    () => "ts",
  );

  return (
    <div class="w-full max-w-lg">
      <CodeBlock>
        <CodeBlockHeader>
          <CodeBlockTitle>
            <IconPlaceholder
              lucide="file-code"
              tabler="file-code"
              ph="file-code"
              ri="file-code-line"
              hugeicons="file-code"
            />
            src/routes/api/chat.ts
          </CodeBlockTitle>
          <CodeBlockActions>
            <Button
              variant="ghost"
              size="icon-xs"
              aria-label="Wrap lines"
              aria-pressed={wrap() ? "true" : "false"}
              class="aria-pressed:text-foreground"
              onClick={() => {
                setWrap(!wrap());
              }}
            >
              <IconPlaceholder
                lucide="wrap-text"
                tabler="text-wrap"
                ph="text-align-left"
                ri="text-wrap"
                hugeicons="text-wrap"
              />
            </Button>
            <Button
              variant="ghost"
              size="icon-xs"
              aria-label="Download"
              onClick={() => download(code, "chat.ts")}
            >
              <IconPlaceholder
                lucide="download"
                tabler="download"
                ph="download-simple"
                ri="download-line"
                hugeicons="download-04"
              />
            </Button>
            <CodeBlockCopyButton value={code} />
          </CodeBlockActions>
        </CodeBlockHeader>
        <CodeBlockContent wrap={wrap()} lineNumbers>
          <For each={lines()}>
            {(line, index) => (
              <CodeBlockLine variant={index() >= 5 && index() <= 9 ? "highlighted" : "default"}>
                <HighlightedLine line={line} />
              </CodeBlockLine>
            )}
          </For>
        </CodeBlockContent>
      </CodeBlock>
    </div>
  );
}
