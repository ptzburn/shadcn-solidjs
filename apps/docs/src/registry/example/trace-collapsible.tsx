import { IconPlaceholder } from "~/registry/icons/icon-placeholder.tsx";
import { CodeBlock, CodeBlockContent } from "~/registry/ui/code-block.tsx";
import {
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from "~/registry/ui/trace.tsx";

export default function TraceCollapsibleDemo() {
  return (
    <div class="w-full max-w-sm">
      <TraceCollapsible>
        <TraceCollapsibleTrigger>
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
        </TraceCollapsibleTrigger>
        <TraceCollapsibleContent>
          <CodeBlock size="sm">
            <CodeBlockContent wrap class="max-h-64">
              {"$ node --version\nv24.18.0"}
            </CodeBlockContent>
          </CodeBlock>
        </TraceCollapsibleContent>
      </TraceCollapsible>
    </div>
  );
}
