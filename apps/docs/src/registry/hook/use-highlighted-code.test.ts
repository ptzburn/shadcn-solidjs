import { createRoot, createSignal, flush } from "solid-js";
import { describe, expect, it, vi } from "vite-plus/test";
import { highlightCode } from "../lib/highlighter.ts";
import { useHighlightedCode } from "./use-highlighted-code.tsx";

const run = <T>(fn: () => T) => {
  let dispose!: () => void;
  const value = createRoot((d) => {
    dispose = d;
    return fn();
  });
  return { value, dispose };
};

const settle = async (read: () => unknown[], check: (lines: unknown[]) => void) =>
  vi.waitFor(() => {
    flush();
    check(read());
  });

describe("useHighlightedCode", () => {
  it("keeps plain lines for a language that is not listed", async () => {
    const { value: lines, dispose } = run(() =>
      useHighlightedCode(
        () => "x\ny",
        () => "brainfuck",
      ),
    );
    await new Promise((resolve) => setTimeout(resolve, 50));
    flush();
    expect(lines()).toEqual(["x", "y"]);
    dispose();
  });

  it("does not render a trailing newline as an extra line", async () => {
    const { value: lines, dispose } = run(() =>
      useHighlightedCode(
        () => "a\nb\n",
        () => "ts",
      ),
    );
    await settle(lines, (current) => {
      expect(current).toHaveLength(2);
      expect(typeof current[0]).not.toBe("string");
    });
    dispose();
  });

  it("matches a one-shot highlight after streaming in pieces", async () => {
    const [code, setCode] = createSignal("const s = `open");
    const { value: lines, dispose } = run(() => useHighlightedCode(code, () => "ts"));
    await settle(lines, (current) => expect(typeof current[0]).not.toBe("string"));
    setCode("const s = `open\nstill inside`");
    flush();
    setCode("const s = `open\nstill inside`\nconst t = 1");
    flush();
    expect(lines()).toEqual(
      await highlightCode("const s = `open\nstill inside`\nconst t = 1", "ts"),
    );
    dispose();
  });

  it("drops the old language's lines when the language changes", async () => {
    const source = "def f():\n    return 'x'";
    const [language, setLanguage] = createSignal("ts");
    const { value: lines, dispose } = run(() => useHighlightedCode(() => source, language));
    await settle(lines, (current) => expect(typeof current[0]).not.toBe("string"));
    setLanguage("python");
    const python = await highlightCode(source, "python");
    await settle(lines, (current) => expect(current).toEqual(python));
    dispose();
  });
});
