import { IconPlaceholder } from "~/registry/icons/icon-placeholder.tsx";
import { Trace, TraceIcon, TraceLine, TraceTitle } from "~/registry/ui/trace.tsx";

export default function TraceLink() {
  return (
    <Trace class="max-w-sm">
      <a href="#link">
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
      <a href="https://docs.solidjs.com/quick-start" target="_blank" rel="noreferrer">
        <TraceLine>
          <TraceIcon>
            <IconPlaceholder
              lucide="globe"
              tabler="world"
              ph="globe"
              ri="global-line"
              hugeicons="globe-02"
            />
          </TraceIcon>
          <TraceTitle>
            Quick start | docs.solidjs.com
            <span class="sr-only"> (opens in a new tab)</span>
          </TraceTitle>
          <TraceIcon>
            <IconPlaceholder
              lucide="arrow-up-right"
              tabler="arrow-up-right"
              ph="arrow-up-right"
              ri="arrow-right-up-line"
              hugeicons="arrow-up-right-01"
            />
          </TraceIcon>
        </TraceLine>
      </a>
    </Trace>
  );
}
