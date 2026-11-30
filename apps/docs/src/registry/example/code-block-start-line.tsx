import { HighlightedLine, useHighlightedCode } from "~/lib/hooks/use-highlighted-code.tsx";
import {
  CodeBlock,
  CodeBlockContent,
  CodeBlockHeader,
  CodeBlockLine,
  CodeBlockTitle,
} from "~/registry/ui/code-block.tsx";
import { For } from "solid-js";

const code = `  if (!session) {
    throw redirect("/login");
  }

  const projects = await db.project.findMany({
    where: { ownerId: session.user.id },
    orderBy: { updatedAt: "desc" },
  });

  return projects;
}, "projects");`;

export default function CodeBlockStartLine() {
  const lines = useHighlightedCode(
    () => code,
    () => "tsx",
  );

  return (
    <div class="w-full max-w-md">
      <CodeBlock>
        <CodeBlockHeader>
          <CodeBlockTitle>src/routes/dashboard.tsx</CodeBlockTitle>
        </CodeBlockHeader>
        <CodeBlockContent lineNumbers startLine={995}>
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
