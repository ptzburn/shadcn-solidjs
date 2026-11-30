import { readFileSync } from "node:fs";
import { expect, test } from "vite-plus/test";
import { ui } from "./registry-ui.ts";

const packageVersion: string = JSON.parse(
  readFileSync(new URL("../../../../packages/solid/package.json", import.meta.url), "utf8"),
).version;

test("every registry item asks for the current @ptzburn/shadcn-solid release", () => {
  const ranges = ui
    .flatMap((item) => item.dependencies ?? [])
    .filter((dependency) => dependency.startsWith("@ptzburn/shadcn-solid@"));

  expect(ranges.length).toBeGreaterThan(1);
  for (const range of ranges) {
    expect(range).toBe(`@ptzburn/shadcn-solid@^${packageVersion}`);
  }
});
