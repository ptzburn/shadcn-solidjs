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

const patch = ` export function Greeting(props: { name: string }) {
-  return <p>Hello, {props.name}</p>
+  return <p class="text-sm text-muted-foreground">
+    Hello, {props.name}!
+  </p>
 }`;

function getVariant(line: string) {
  if (line.startsWith("+")) {
    return "added";
  }

  if (line.startsWith("-")) {
    return "removed";
  }

  return "default";
}

export default function CodeBlockDiff() {
  return (
    <div class="w-full max-w-md">
      <CodeBlock>
        <CodeBlockHeader>
          <CodeBlockTitle>src/components/greeting.tsx</CodeBlockTitle>
          <CodeBlockActions>
            <CodeBlockCopyButton value={patch} />
          </CodeBlockActions>
        </CodeBlockHeader>
        <CodeBlockContent>
          <For each={patch.split("\n")}>
            {(line) => <CodeBlockLine variant={getVariant(line)}>{line.slice(1)}</CodeBlockLine>}
          </For>
        </CodeBlockContent>
      </CodeBlock>
    </div>
  );
}
