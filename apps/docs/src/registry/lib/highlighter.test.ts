import { describe, expect, it } from "vite-plus/test";
import { highlightCode, loadHighlighter } from "./highlighter.ts";

const text = (line: { content: string }[]) => line.map((token) => token.content).join("");

describe("highlightCode", () => {
  it("returns one line of tokens carrying light and dark colors", async () => {
    const lines = await highlightCode("const a = 1", "ts");
    expect(lines).toHaveLength(1);
    expect(text(lines![0]!)).toBe("const a = 1");
    expect(lines![0]!.some((token) => "--shiki-light" in token.style)).toBe(true);
  });

  it("returns null for a language that is not listed", async () => {
    expect(await highlightCode("x", "brainfuck")).toBeNull();
  });

  it("returns null for names inherited from Object", async () => {
    expect(await highlightCode("a b", "constructor")).toBeNull();
    expect(await highlightCode("a b", "__proto__")).toBeNull();
    expect(await highlightCode("a b", "toString")).toBeNull();
  });

  it("returns plain data that survives JSON serialization", async () => {
    const lines = await highlightCode("let x = 1\nlet y = 2", "js");
    expect(JSON.parse(JSON.stringify(lines))).toEqual(lines);
  });

  it("renders ANSI escapes as colored text without the escape codes", async () => {
    const lines = await highlightCode("\u001b[31mred\u001b[0m plain", "ansi");
    expect(text(lines![0]!)).toBe("red plain");
    const red = lines![0]!.find((token) => token.content === "red");
    expect(red?.style).not.toEqual({});
  });
});

describe("loadHighlighter", () => {
  it("continues from the grammar state of earlier lines", async () => {
    const highlighter = await loadHighlighter("ts");
    const first = highlighter!.highlight("const s = `open");
    const continued = highlighter!.highlight("still inside`", first.state);
    const whole = highlighter!.highlight("const s = `open\nstill inside`");
    expect(continued.lines[0]).toEqual(whole.lines[1]);
  });
});
