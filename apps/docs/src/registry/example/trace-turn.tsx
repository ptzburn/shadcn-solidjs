import { IconPlaceholder } from "~/registry/icons/icon-placeholder.tsx";
import { CodeBlock, CodeBlockContent } from "~/registry/ui/code-block.tsx";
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

export default function TraceTurn() {
  return (
    <div class="w-full max-w-sm">
      <TraceCollapsible forceMount defaultOpen>
        <TraceCollapsibleTrigger>
          <TraceLine status="error">
            <TraceTitle>Worked for 2m 4s, 1 command failed</TraceTitle>
          </TraceLine>
        </TraceCollapsibleTrigger>
        <TraceCollapsibleContent class="flex flex-col gap-2">
          <Trace>
            <TraceCollapsible>
              <TraceCollapsibleTrigger>
                <TraceLine>
                  <TraceIcon>
                    <IconPlaceholder
                      lucide="brain"
                      tabler="brain"
                      ph="brain"
                      ri="brain-line"
                      hugeicons="brain"
                    />
                  </TraceIcon>
                  <TraceTitle>Thought</TraceTitle>
                  <TraceDescription>12s</TraceDescription>
                </TraceLine>
              </TraceCollapsibleTrigger>
              <TraceCollapsibleContent class="whitespace-pre-wrap">
                I should check which package managers are installed before I scaffold anything.
              </TraceCollapsibleContent>
            </TraceCollapsible>
            <TraceCollapsible forceMount defaultOpen>
              <TraceCollapsibleTrigger>
                <TraceLine status="error">
                  <TraceIcon>
                    <IconPlaceholder
                      lucide="terminal"
                      tabler="terminal"
                      ph="terminal"
                      ri="terminal-line"
                      hugeicons="computer-terminal-01"
                    />
                  </TraceIcon>
                  <TraceTitle>Ran 2 commands, 1 failed</TraceTitle>
                </TraceLine>
              </TraceCollapsibleTrigger>
              <TraceCollapsibleContent>
                <Trace>
                  <TraceLine>
                    <TraceIcon>
                      <IconPlaceholder
                        lucide="terminal"
                        tabler="terminal"
                        ph="terminal"
                        ri="terminal-line"
                        hugeicons="computer-terminal-01"
                      />
                    </TraceIcon>
                    <TraceTitle>Ran node --version</TraceTitle>
                  </TraceLine>
                  <TraceCollapsible>
                    <TraceCollapsibleTrigger>
                      <TraceLine status="error">
                        <TraceIcon>
                          <IconPlaceholder
                            lucide="terminal"
                            tabler="terminal"
                            ph="terminal"
                            ri="terminal-line"
                            hugeicons="computer-terminal-01"
                          />
                        </TraceIcon>
                        <TraceTitle>Failed to run pnpm --version</TraceTitle>
                      </TraceLine>
                    </TraceCollapsibleTrigger>
                    <TraceCollapsibleContent>
                      <CodeBlock size="sm" variant="destructive">
                        <CodeBlockContent wrap class="max-h-64">
                          command not found: pnpm
                        </CodeBlockContent>
                      </CodeBlock>
                    </TraceCollapsibleContent>
                  </TraceCollapsible>
                </Trace>
              </TraceCollapsibleContent>
            </TraceCollapsible>
          </Trace>
          <p>Node is installed and pnpm is not. Reading the docs config.</p>
          <Trace>
            <a href="#turn">
              <TraceLine>
                <TraceIcon>
                  <IconPlaceholder
                    lucide="file-text"
                    tabler="file-text"
                    ph="file-text"
                    ri="file-text-line"
                    hugeicons="file-01"
                  />
                </TraceIcon>
                <TraceTitle>Read apps/docs/src/config/docs.ts</TraceTitle>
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
            </a>
          </Trace>
        </TraceCollapsibleContent>
      </TraceCollapsible>
    </div>
  );
}
