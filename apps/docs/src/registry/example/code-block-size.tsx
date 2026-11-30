import { IconPlaceholder } from "~/registry/icons/icon-placeholder.tsx";
import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockHeader,
  CodeBlockTitle,
} from "~/registry/ui/code-block.tsx";
import { For } from "solid-js";

const output = `$ pnpm add ai zod
Progress: resolved 412, reused 398, downloaded 14, added 14, done
Done in 2.8s using pnpm v10.18.0`;

export default function CodeBlockSize() {
  return (
    <div class="flex w-full max-w-md flex-col gap-4">
      <For each={["default", "sm"] as const}>
        {(size) => (
          <CodeBlock size={size}>
            <CodeBlockHeader>
              <CodeBlockTitle>
                <IconPlaceholder
                  lucide="terminal"
                  tabler="terminal"
                  ph="terminal"
                  ri="terminal-line"
                  hugeicons="computer-terminal-01"
                />
                Terminal
              </CodeBlockTitle>
              <CodeBlockActions>
                <CodeBlockCopyButton value={output} />
              </CodeBlockActions>
            </CodeBlockHeader>
            <CodeBlockContent wrap>{output}</CodeBlockContent>
          </CodeBlock>
        )}
      </For>
    </div>
  );
}
