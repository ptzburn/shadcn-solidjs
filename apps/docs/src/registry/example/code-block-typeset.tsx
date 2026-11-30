import { HighlightedLine, useHighlightedCode } from "~/lib/hooks/use-highlighted-code.tsx";
import { IconPlaceholder } from "~/registry/icons/icon-placeholder.tsx";
import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockHeader,
  CodeBlockLine,
  CodeBlockTitle,
} from "~/registry/ui/code-block.tsx";
import { For } from "solid-js";

const code = `import { streamText } from "ai";

export async function POST(event: APIEvent) {
  const { messages } = await event.request.json();
  const result = streamText({ model: "anthropic/claude-sonnet-4.5", messages });

  return result.toUIMessageStreamResponse();
}`;

export default function CodeBlockTypeset() {
  const lines = useHighlightedCode(
    () => code,
    () => "ts",
  );

  return (
    <div class="typeset w-full max-w-md">
      <h3>Stream a response</h3>
      <p>
        Create an API route that calls <code>streamText</code> and returns the stream to the client.
      </p>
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
            <CodeBlockCopyButton value={code} />
          </CodeBlockActions>
        </CodeBlockHeader>
        <CodeBlockContent lineNumbers>
          <For each={lines()}>
            {(line) => (
              <CodeBlockLine>
                <HighlightedLine line={line} />
              </CodeBlockLine>
            )}
          </For>
        </CodeBlockContent>
      </CodeBlock>
      <p>The client reads the stream and renders the answer while it is written.</p>
    </div>
  );
}
