import { IconPlaceholder } from "~/registry/icons/icon-placeholder.tsx";
import { Trace, TraceIcon, TraceLine, TraceTitle } from "~/registry/ui/trace.tsx";

export default function TraceStatic() {
  return (
    <Trace class="max-w-sm">
      <TraceLine>
        <TraceIcon>
          <IconPlaceholder
            lucide="git-branch"
            tabler="git-branch"
            ph="git-branch"
            ri="git-branch-line"
            hugeicons="git-branch"
          />
        </TraceIcon>
        <TraceTitle>Created branch fix/frozen-lockfile</TraceTitle>
      </TraceLine>
    </Trace>
  );
}
