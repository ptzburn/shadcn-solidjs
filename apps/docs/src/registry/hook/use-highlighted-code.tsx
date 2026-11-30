import type { HighlightLine, Highlighter, GrammarState } from "~/lib/highlighter.ts";
import { loadHighlighter } from "~/lib/highlighter.ts";
import type { Accessor, Component } from "solid-js";
import { createEffect, createMemo, createSignal, For } from "solid-js";

type Cache = {
  highlighter: Highlighter | null;
  text: string;
  lines: HighlightLine[];
  state?: GrammarState | undefined;
};

const useHighlightedCode = (
  value: Accessor<string>,
  language: Accessor<string>,
): Accessor<(string | HighlightLine)[]> => {
  const [loaded, setLoaded] = createSignal<{
    language: string;
    highlighter: Highlighter | null;
  } | null>(null);

  createEffect(language, (lang) => {
    let cancelled = false;
    loadHighlighter(lang)
      .then((next) => {
        if (!cancelled) {
          setLoaded({ language: lang, highlighter: next });
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  });

  const highlighter = createMemo(() => {
    const current = loaded();
    return current?.language === language() ? current.highlighter : null;
  });

  let cache: Cache = { highlighter: null, text: "", lines: [] };

  return createMemo(() => {
    const raw = value();
    const code = raw.endsWith("\n") ? raw.slice(0, -1) : raw;
    const current = highlighter();
    if (!current) {
      return code.split("\n");
    }

    if (cache.highlighter !== current || !code.startsWith(cache.text)) {
      cache = { highlighter: current, text: "", lines: [] };
    }

    const end = code.lastIndexOf("\n") + 1;
    if (end > cache.text.length) {
      const result = current.highlight(code.slice(cache.text.length, end - 1), cache.state);
      cache = {
        highlighter: current,
        text: code.slice(0, end),
        lines: [...cache.lines, ...result.lines],
        state: result.state,
      };
    }

    const tail = current.highlight(code.slice(end), cache.state).lines[0] ?? [];
    return [...cache.lines, tail];
  });
};

const HighlightedLine: Component<{ line: string | HighlightLine }> = (props) => (
  <>
    {typeof props.line === "string" ? (
      props.line
    ) : (
      <For each={props.line}>
        {(token) => (
          <span style={token.style} class="text-(--shiki-light) dark:text-(--shiki-dark)">
            {token.content}
          </span>
        )}
      </For>
    )}
  </>
);

export { HighlightedLine, useHighlightedCode };
