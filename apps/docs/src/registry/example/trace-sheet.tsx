import { IconPlaceholder } from "~/registry/icons/icon-placeholder.tsx";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "~/registry/ui/sheet.tsx";
import { Trace, TraceIcon, TraceLine, TraceTitle } from "~/registry/ui/trace.tsx";

export default function TraceSheet() {
  return (
    <Trace class="max-w-sm">
      <Sheet>
        <SheetTrigger>
          <TraceLine>
            <TraceIcon>
              <IconPlaceholder
                lucide="folder-search"
                tabler="folder-search"
                ph="magnifying-glass"
                ri="folder-open-line"
                hugeicons="folder-search"
              />
            </TraceIcon>
            <TraceTitle>Explored 4 files</TraceTitle>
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
            <SheetTitle>Explored 4 files</SheetTitle>
            <SheetDescription>Files read while preparing the response.</SheetDescription>
          </SheetHeader>
          <ul class="flex flex-col gap-2 px-6 font-mono text-xs">
            <li>apps/docs/src/config/docs.ts</li>
            <li>apps/docs/src/lib/registry.ts</li>
            <li>apps/docs/vite.config.ts</li>
            <li>apps/docs/package.json</li>
          </ul>
        </SheetContent>
      </Sheet>
    </Trace>
  );
}
