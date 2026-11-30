import { IconPlaceholder } from "~/registry/icons/icon-placeholder.tsx";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "~/registry/ui/dialog.tsx";
import { Trace, TraceIcon, TraceLine, TraceTitle } from "~/registry/ui/trace.tsx";
import { For } from "solid-js";

const results = [
  {
    title: "Caching build outputs",
    href: "https://vite.dev/guide/build",
  },
  {
    title: "Static assets reference",
    href: "https://developers.cloudflare.com/workers/static-assets/",
  },
  {
    title: "Deploy hooks and cache keys",
    href: "https://developers.cloudflare.com/pages/configuration/deploy-hooks/",
  },
];

export default function TraceDialog() {
  return (
    <Trace class="max-w-sm">
      <Dialog>
        <DialogTrigger>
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
            <TraceTitle>Searched the web for cache keys</TraceTitle>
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
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Searched the web for cache keys</DialogTitle>
            <DialogDescription>Three results were used in the response.</DialogDescription>
          </DialogHeader>
          <Trace>
            <For each={results}>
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
        </DialogContent>
      </Dialog>
    </Trace>
  );
}
