import { HighlightedLine, useHighlightedCode } from "~/lib/hooks/use-highlighted-code.tsx";
import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockHeader,
  CodeBlockLine,
  CodeBlockTitle,
} from "~/registry/ui/code-block.tsx";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "~/registry/ui/tabs.tsx";
import { For } from "solid-js";

const files = [
  {
    id: "route",
    title: "src/routes/api/chat.ts",
    language: "ts",
    code: `import { streamText } from "ai";

export async function POST(event: APIEvent) {
  const { messages } = await event.request.json();
  const result = streamText({ model: "anthropic/claude-sonnet-4.5", messages });

  return result.toUIMessageStreamResponse();
}`,
  },
  {
    id: "chat",
    title: "src/components/chat.tsx",
    language: "tsx",
    code: `import { useChat } from "~/lib/chat";

export function Chat() {
  const chat = useChat();

  return <MessageList messages={chat.messages} />;
}`,
  },
  {
    id: "env",
    title: ".env",
    language: "bash",
    code: "AI_GATEWAY_API_KEY=your-api-key",
  },
];

function FileCode(props: { code: string; language: string }) {
  const lines = useHighlightedCode(
    () => props.code,
    () => props.language,
  );

  return (
    <CodeBlockContent lineNumbers>
      <For each={lines()}>
        {(line) => (
          <CodeBlockLine>
            <HighlightedLine line={line} />
          </CodeBlockLine>
        )}
      </For>
    </CodeBlockContent>
  );
}

export default function CodeBlockTabs() {
  return (
    <Tabs defaultValue="route" class="w-full max-w-md">
      <TabsList>
        <For each={files}>
          {(file) => <TabsTrigger value={file.id}>{file.title.split("/").at(-1)}</TabsTrigger>}
        </For>
      </TabsList>
      <For each={files}>
        {(file) => (
          <TabsContent value={file.id}>
            <CodeBlock>
              <CodeBlockHeader>
                <CodeBlockTitle>{file.title}</CodeBlockTitle>
                <CodeBlockActions>
                  <CodeBlockCopyButton value={file.code} />
                </CodeBlockActions>
              </CodeBlockHeader>
              <FileCode code={file.code} language={file.language} />
            </CodeBlock>
          </TabsContent>
        )}
      </For>
    </Tabs>
  );
}
