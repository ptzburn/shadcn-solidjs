import { render } from "@solidjs/web";
import { createSignal, flush } from "solid-js";
import { expect, test } from "vite-plus/test";

test("renders and updates a Solid component in jsdom", () => {
  const container = document.createElement("div");
  const [count, setCount] = createSignal(0);
  const dispose = render(() => <span data-testid="x">{count()}</span>, container);
  expect(container.textContent).toBe("0");
  setCount(1);
  flush();
  expect(container.textContent).toBe("1");
  dispose();
});
