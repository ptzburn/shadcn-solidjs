import { expect, test } from "vite-plus/test";
import { toDisplaySource } from "./display-source.ts";

test("points registry imports at the paths the shadcn CLI installs to", () => {
  const source = [
    'import { Button } from "~/registry/ui/button.tsx";',
    'import { useHighlightedCode } from "~/lib/hooks/use-highlighted-code.tsx";',
    'import { highlightCode } from "~/lib/highlighter.ts";',
    'import { cn } from "~/lib/utils.ts";',
  ].join("\n");

  expect(toDisplaySource(source)).toBe(
    [
      'import { Button } from "~/components/ui/button.tsx";',
      'import { useHighlightedCode } from "~/hooks/use-highlighted-code.tsx";',
      'import { highlightCode } from "~/lib/highlighter.ts";',
      'import { cn } from "~/lib/utils.ts";',
    ].join("\n"),
  );
});
