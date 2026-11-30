import { IconPlaceholder } from "~/registry/icons/icon-placeholder.tsx";
import { Badge } from "~/registry/ui/badge.tsx";
import { CodeBlock, CodeBlockContent } from "~/registry/ui/code-block.tsx";
import {
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from "~/registry/ui/trace.tsx";

export default function TraceSteps() {
  return (
    <div class="w-full max-w-sm">
      <TraceCollapsible forceMount defaultOpen>
        <TraceCollapsibleTrigger>
          <TraceLine status="running">
            <TraceTitle>Looking into the slow deploy</TraceTitle>
          </TraceLine>
        </TraceCollapsibleTrigger>
        <TraceCollapsibleContent>
          <Trace>
            <TraceCollapsible>
              <TraceCollapsibleTrigger>
                <TraceLine>
                  <TraceIcon>
                    <IconPlaceholder
                      lucide="search"
                      tabler="search"
                      ph="magnifying-glass"
                      ri="search-line"
                      hugeicons="search-01"
                    />
                  </TraceIcon>
                  <TraceTitle>Searched for the checkout build log</TraceTitle>
                </TraceLine>
              </TraceCollapsibleTrigger>
              <TraceCollapsibleContent class="flex flex-wrap gap-1.5">
                <Badge variant="secondary">cloudflare.com</Badge>
                <Badge variant="secondary">github.com</Badge>
              </TraceCollapsibleContent>
            </TraceCollapsible>
            <a href="#steps">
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
                <TraceTitle>Read the last twelve deploys</TraceTitle>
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
            <TraceCollapsible>
              <TraceCollapsibleTrigger>
                <TraceLine status="running">
                  <TraceIcon>
                    <IconPlaceholder
                      lucide="search"
                      tabler="search"
                      ph="magnifying-glass"
                      ri="search-line"
                      hugeicons="search-01"
                    />
                  </TraceIcon>
                  <TraceTitle>Searching for the cache key</TraceTitle>
                </TraceLine>
              </TraceCollapsibleTrigger>
              <TraceCollapsibleContent>
                <CodeBlock size="sm">
                  <CodeBlockContent wrap class="max-h-64">
                    cache key image optimization
                  </CodeBlockContent>
                </CodeBlock>
              </TraceCollapsibleContent>
            </TraceCollapsible>
          </Trace>
        </TraceCollapsibleContent>
      </TraceCollapsible>
    </div>
  );
}
