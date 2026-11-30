import { describe, expect, it } from "vite-plus/test";
import { splitFences } from "./code-block-markdown.tsx";

describe("splitFences", () => {
  it("splits prose and a closed fence", () => {
    expect(splitFences("Intro\n\n```ts\nconst a = 1\n```\n\nOutro")).toEqual([
      { type: "prose", text: "Intro" },
      { type: "code", lang: "ts", code: "const a = 1", complete: true },
      { type: "prose", text: "Outro" },
    ]);
  });

  it("marks a fence that has not closed yet as incomplete", () => {
    expect(splitFences("Intro\n\n```tsx\nexport function A() {")).toEqual([
      { type: "prose", text: "Intro" },
      { type: "code", lang: "tsx", code: "export function A() {", complete: false },
    ]);
  });

  it("treats a fence opened with no code yet as an empty incomplete block", () => {
    expect(splitFences("```")).toEqual([{ type: "code", lang: "", code: "", complete: false }]);
  });

  it("keeps blank lines inside a fence", () => {
    expect(splitFences("```py\na\n\nb\n```")).toEqual([
      { type: "code", lang: "py", code: "a\n\nb", complete: true },
    ]);
  });

  it("returns nothing for empty text", () => {
    expect(splitFences("")).toEqual([]);
  });
});
