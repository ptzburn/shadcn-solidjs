import { IconPlaceholder } from "~/registry/icons/icon-placeholder.tsx";
import { CodeBlock, CodeBlockContent, CodeBlockLine } from "~/registry/ui/code-block.tsx";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "~/registry/ui/sheet.tsx";
import {
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceDescription,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from "~/registry/ui/trace.tsx";
import { For, Show } from "solid-js";

const files = [
  {
    path: "src/routes/login.tsx",
    added: false,
    additions: 2,
    deletions: 2,
    diff: `@@ -14,7 +14,7 @@ export default function Login() {
   const [params] = useSearchParams();
   const next = () => params.next;
-  const redirectTo = () =>
-    next()?.startsWith("/") ? next() : "/";
+  const redirectTo = () => safeRedirect(next());
+
   return <LoginForm redirectTo={redirectTo()} />;
 }`,
  },
  {
    path: "src/lib/auth/redirect.ts",
    added: true,
    additions: 7,
    deletions: 0,
    diff: `@@ -0,0 +1,7 @@
+export function safeRedirect(next: string | undefined) {
+  if (!next || !next.startsWith("/") || next.startsWith("//")) {
+    return "/";
+  }
+
+  return next;
+}`,
  },
];

function DiffLines(props: { diff: string }) {
  return (
    <For each={props.diff.split("\n")}>
      {(line) => (
        <Show
          when={!line.startsWith("@@")}
          fallback={<CodeBlockLine class="text-muted-foreground">{line}</CodeBlockLine>}
        >
          <CodeBlockLine
            variant={line.startsWith("+") ? "added" : line.startsWith("-") ? "removed" : "default"}
          >
            {line.slice(1)}
          </CodeBlockLine>
        </Show>
      )}
    </For>
  );
}

export default function TraceCommit() {
  return (
    <Trace class="max-w-sm">
      <TraceCollapsible defaultOpen>
        <TraceCollapsibleTrigger>
          <TraceLine>
            <TraceIcon>
              <IconPlaceholder
                lucide="git-commit-horizontal"
                tabler="git-commit"
                ph="git-commit"
                ri="git-commit-line"
                hugeicons="git-commit"
              />
            </TraceIcon>
            <TraceTitle>Committed a1b2c3: Fix the login redirect</TraceTitle>
          </TraceLine>
        </TraceCollapsibleTrigger>
        <TraceCollapsibleContent>
          <Trace>
            <For each={files}>
              {(file) => (
                <Sheet>
                  <SheetTrigger>
                    <TraceLine>
                      <TraceIcon>
                        <Show
                          when={file.added}
                          fallback={
                            <IconPlaceholder
                              lucide="file-pen"
                              tabler="file-pencil"
                              ph="note-pencil"
                              ri="file-edit-line"
                              hugeicons="file-edit"
                            />
                          }
                        >
                          <IconPlaceholder
                            lucide="file-plus"
                            tabler="file-plus"
                            ph="file-plus"
                            ri="file-add-line"
                            hugeicons="file-add"
                          />
                        </Show>
                      </TraceIcon>
                      <TraceTitle>
                        {file.added ? "Added" : "Edited"} {file.path}
                      </TraceTitle>
                      <TraceDescription class="font-mono">
                        +{file.additions} −{file.deletions}
                      </TraceDescription>
                      <TraceIcon>
                        <IconPlaceholder
                          lucide="chevron-right"
                          tabler="chevron-right"
                          ph="caret-right"
                          ri="arrow-right-s-line"
                          hugeicons="arrow-right-01"
                        />
                      </TraceIcon>
                    </TraceLine>
                  </SheetTrigger>
                  <SheetContent>
                    <SheetHeader>
                      <SheetTitle class="font-mono">{file.path}</SheetTitle>
                      <SheetDescription>
                        {file.additions} additions, {file.deletions} deletions
                      </SheetDescription>
                    </SheetHeader>
                    <CodeBlock class="mx-6 mb-6 w-auto">
                      <CodeBlockContent>
                        <DiffLines diff={file.diff} />
                      </CodeBlockContent>
                    </CodeBlock>
                  </SheetContent>
                </Sheet>
              )}
            </For>
          </Trace>
        </TraceCollapsibleContent>
      </TraceCollapsible>
    </Trace>
  );
}
