import { CodeBlock, CodeBlockContent, CodeBlockLine } from "~/registry/ui/code-block.tsx";
import { For } from "solid-js";

const code = `export default defineConfig({
  server: {
    port: 3000,
    strictPort: true,
  },
  build: {
    target: "esnext",
  },
})`;

const highlighted = [2, 3];

export default function CodeBlockHighlightedLines() {
  return (
    <div class="w-full max-w-md">
      <CodeBlock>
        <CodeBlockContent lineNumbers>
          <For each={code.split("\n")}>
            {(line, index) => (
              <CodeBlockLine variant={highlighted.includes(index()) ? "highlighted" : "default"}>
                {line}
              </CodeBlockLine>
            )}
          </For>
        </CodeBlockContent>
      </CodeBlock>
    </div>
  );
}
