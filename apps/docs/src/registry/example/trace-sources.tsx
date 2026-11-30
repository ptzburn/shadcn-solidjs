import { IconPlaceholder } from "~/registry/icons/icon-placeholder.tsx";
import {
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from "~/registry/ui/trace.tsx";
import { For } from "solid-js";

const sources = [
  {
    title: "Quick start | docs.solidjs.com",
    href: "https://docs.solidjs.com/quick-start",
  },
  {
    title: "solid-js | npmjs.com",
    href: "https://www.npmjs.com/package/solid-js",
  },
  {
    title: "Settings: minimumReleaseAge | pnpm.io",
    href: "https://pnpm.io/settings#minimumreleaseage",
  },
];

export default function TraceSources() {
  return (
    <div class="w-full max-w-sm">
      <TraceCollapsible defaultOpen>
        <TraceCollapsibleTrigger>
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
            <TraceTitle>Used {sources.length} sources</TraceTitle>
          </TraceLine>
        </TraceCollapsibleTrigger>
        <TraceCollapsibleContent>
          <Trace>
            <For each={sources}>
              {(item) => (
                <a href={item.href} target="_blank" rel="noreferrer">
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
                      {item.title}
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
              )}
            </For>
          </Trace>
        </TraceCollapsibleContent>
      </TraceCollapsible>
    </div>
  );
}
