import { describe, expect, it } from "vite-plus/test";
import { splitLines } from "./code-block.tsx";

describe("splitLines", () => {
  it("drops a single trailing newline so it does not render an empty numbered line", () => {
    expect(splitLines("a\nb\n")).toEqual(["a", "b"]);
  });

  it("keeps blank lines in the middle", () => {
    expect(splitLines("a\n\nb")).toEqual(["a", "", "b"]);
  });

  it("returns one empty line for an empty string", () => {
    expect(splitLines("")).toEqual([""]);
  });
});
