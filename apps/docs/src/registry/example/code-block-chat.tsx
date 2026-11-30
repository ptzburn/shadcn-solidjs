import { HighlightedLine, useHighlightedCode } from "~/lib/hooks/use-highlighted-code.tsx";
import { Bubble, BubbleContent } from "~/registry/ui/bubble.tsx";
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
import { For } from "solid-js";

const code = `import { streamText } from "ai"

export async function POST(request: Request) {
  const { messages } = await request.json()

  const result = streamText({
    model: "anthropic/claude-sonnet-4.5",
    messages,
  })

  return result.toUIMessageStreamResponse()
}`;

export default function CodeBlockChat() {
  const lines = useHighlightedCode(
    () => code,
    () => "ts",
  );

  return (
    <div class="flex w-full max-w-md flex-col gap-4 text-sm">
      <Message align="end">
        <MessageContent>
          <Bubble variant="muted">
            <BubbleContent>How do I stream a response?</BubbleContent>
          </Bubble>
        </MessageContent>
      </Message>
      <Message>
        <MessageContent class="gap-3">
          <p>Create a route handler that returns the stream:</p>
          <CodeBlock>
            <CodeBlockHeader>
              <CodeBlockTitle>src/routes/api/chat.ts</CodeBlockTitle>
              <CodeBlockActions>
                <CodeBlockCopyButton value={code} />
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
          <p>The client reads the stream as it arrives.</p>
        </MessageContent>
      </Message>
    </div>
  );
}
