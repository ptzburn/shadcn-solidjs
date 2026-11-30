import { IconPlaceholder } from "~/registry/icons/icon-placeholder.tsx";
import { Spinner } from "~/registry/ui/spinner.tsx";
import { Trace, TraceIcon, TraceLine, TraceTitle } from "~/registry/ui/trace.tsx";

export default function TraceStatus() {
  return (
    <Trace class="max-w-sm">
      <TraceLine>
        <TraceIcon>
          <IconPlaceholder
            lucide="circle-check"
            tabler="circle-check"
            ph="check-circle"
            ri="checkbox-circle-line"
            hugeicons="checkmark-circle-02"
          />
        </TraceIcon>
        <TraceTitle>Ran pnpm install</TraceTitle>
      </TraceLine>
      <TraceLine status="error">
        <TraceIcon>
          <IconPlaceholder
            lucide="circle-alert"
            tabler="alert-circle"
            ph="warning-circle"
            ri="error-warning-line"
            hugeicons="alert-circle"
          />
        </TraceIcon>
        <TraceTitle>Failed to run pnpm lint</TraceTitle>
      </TraceLine>
      <TraceLine status="running">
        <TraceIcon>
          <Spinner />
        </TraceIcon>
        <TraceTitle>Running pnpm build</TraceTitle>
      </TraceLine>
      <TraceLine status="pending">
        <TraceIcon>
          <IconPlaceholder
            lucide="circle"
            tabler="circle"
            ph="circle"
            ri="circle-line"
            hugeicons="circle"
          />
        </TraceIcon>
        <TraceTitle>Run pnpm test</TraceTitle>
      </TraceLine>
    </Trace>
  );
}
