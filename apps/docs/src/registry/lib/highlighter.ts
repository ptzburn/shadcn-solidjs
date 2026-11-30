import type { GrammarState, HighlighterCore } from "shiki/core";
import { createHighlighterCore } from "shiki/core";
import { createJavaScriptRegexEngine } from "shiki/engine/javascript";

type HighlightToken = { content: string; style: Record<string, string> };

type HighlightLine = HighlightToken[];

const languages = {
  bash: () => import("shiki/langs/shellscript.mjs"),
  css: () => import("shiki/langs/css.mjs"),
  diff: () => import("shiki/langs/diff.mjs"),
  html: () => import("shiki/langs/html.mjs"),
  javascript: () => import("shiki/langs/javascript.mjs"),
  json: () => import("shiki/langs/json.mjs"),
  jsx: () => import("shiki/langs/jsx.mjs"),
  markdown: () => import("shiki/langs/markdown.mjs"),
  python: () => import("shiki/langs/python.mjs"),
  sql: () => import("shiki/langs/sql.mjs"),
  tsx: () => import("shiki/langs/tsx.mjs"),
  typescript: () => import("shiki/langs/typescript.mjs"),
  yaml: () => import("shiki/langs/yaml.mjs"),
};

const aliases: Record<string, keyof typeof languages> = {
  js: "javascript",
  md: "markdown",
  py: "python",
  sh: "bash",
  shell: "bash",
  shellscript: "bash",
  ts: "typescript",
  yml: "yaml",
  zsh: "bash",
};

let highlighter: Promise<HighlighterCore> | undefined;

const getHighlighter = () => {
  highlighter ??= createHighlighterCore({
    themes: [import("shiki/themes/github-light.mjs"), import("shiki/themes/github-dark.mjs")],
    langs: [],
    engine: createJavaScriptRegexEngine({ forgiving: true }),
  });
  return highlighter;
};

const getLanguage = (language: string) => {
  const name = language.toLowerCase();
  if (name === "ansi") {
    return name;
  }
  if (Object.hasOwn(languages, name)) {
    return name as keyof typeof languages;
  }
  return Object.hasOwn(aliases, name) ? aliases[name]! : null;
};

const loadHighlighter = async (language: string) => {
  const lang = getLanguage(language);
  if (!lang) {
    return null;
  }

  const shiki = await getHighlighter();
  if (lang !== "ansi" && !shiki.getLoadedLanguages().includes(lang)) {
    await shiki.loadLanguage(languages[lang]);
  }

  return {
    highlight(code: string, state?: GrammarState) {
      const tokenize = (text: string) =>
        shiki.codeToTokens(text, {
          lang,
          themes: { light: "github-light", dark: "github-dark" },
          defaultColor: false,
          grammarState: state,
        }).tokens;

      const tokens =
        lang === "ansi" ? code.split("\n").flatMap((line) => tokenize(line)) : tokenize(code);

      return {
        lines: tokens.map((line): HighlightLine =>
          line.map((token) => ({
            content: token.content,
            style: { ...(token.htmlStyle as Record<string, string> | undefined) },
          })),
        ),
        state: shiki.getLastGrammarState(tokens),
      };
    },
  };
};

type Highlighter = NonNullable<Awaited<ReturnType<typeof loadHighlighter>>>;

const highlightCode = async (code: string, language: string): Promise<HighlightLine[] | null> => {
  const loaded = await loadHighlighter(language);
  return loaded ? loaded.highlight(code).lines : null;
};

export type { GrammarState, Highlighter, HighlightLine, HighlightToken };
export { highlightCode, loadHighlighter };
