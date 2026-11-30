import { renderToString } from "@solidjs/web";
import { expect, test } from "vite-plus/test";

test("renders a Solid component to a string", () => {
  const html = renderToString(() => <span data-testid="x">hello</span>);
  expect(html).toContain("hello");
  expect(html).toContain("data-testid");
});
