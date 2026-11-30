import { IconPlaceholder } from "~/registry/icons/icon-placeholder.tsx";
import { Trace, TraceDescription, TraceIcon, TraceLine, TraceTitle } from "~/registry/ui/trace.tsx";

export default function TraceDescriptionDemo() {
  return (
    <Trace class="max-w-sm">
      <TraceLine>
        <TraceIcon>
          <IconPlaceholder
            lucide="file-pen"
            tabler="file-pencil"
            ph="note-pencil"
            ri="file-edit-line"
            hugeicons="file-edit"
          />
        </TraceIcon>
        <TraceTitle>Edited src/components/settings/notification-preferences-form.tsx</TraceTitle>
        <TraceDescription class="font-mono">+48 −12</TraceDescription>
      </TraceLine>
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
        <TraceTitle>Ran pnpm test</TraceTitle>
        <TraceDescription>14s</TraceDescription>
      </TraceLine>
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
        <TraceTitle>Searched for createChatSession</TraceTitle>
        <TraceDescription>8 results</TraceDescription>
      </TraceLine>
    </Trace>
  );
}
