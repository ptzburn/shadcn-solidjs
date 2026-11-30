import { HighlightedLine, useHighlightedCode } from "~/lib/hooks/use-highlighted-code.tsx";
import {
  CodeBlock,
  CodeBlockContent,
  CodeBlockHeader,
  CodeBlockLine,
  CodeBlockTitle,
} from "~/registry/ui/code-block.tsx";
import { For } from "solid-js";

const code = `{
  "location": "San Francisco",
  "temperature": 18,
  "unit": "celsius",
  "conditions": ["fog", "wind"]
}`;

export default function CodeBlockHighlighting() {
  const lines = useHighlightedCode(
    () => code,
    () => "json",
  );

  return (
    <div class="w-full max-w-md">
      <CodeBlock>
        <CodeBlockHeader>
          <CodeBlockTitle>getWeather output</CodeBlockTitle>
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
    </div>
  );
}
