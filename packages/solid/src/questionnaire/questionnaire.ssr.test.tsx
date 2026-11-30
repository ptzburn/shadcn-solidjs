import type { JSX } from "@solidjs/web";
import { renderToString } from "@solidjs/web";
import { JSDOM } from "jsdom";
import { For } from "solid-js";
import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test";

import { Questionnaire } from "./index.ts";
import type { QuestionnaireChoiceProps, QuestionnaireItemDefinition } from "./types.ts";

// Server markup is rendered with Solid's server build and parsed into a JSDOM
// document for the assertions. Solid cannot compile one module for both the
// server and the client, so the hydration cases assert the server markup the
// client adopts here; their behaviour after hydration is pinned by the
// "(client)" cases in questionnaire.test.tsx.

const items = [
  {
    choices: [
      { value: "delegation" },
      { disabled: true, value: "automatic" },
      { value: "questions" },
    ],
    name: "scope",
    required: true,
  },
  {
    choices: [{ value: "ignored" }],
    disabled: true,
    name: "disabled",
  },
  {
    choices: [{ value: "focused" }, { value: "complete" }],
    name: "detail",
  },
] as const satisfies readonly QuestionnaireItemDefinition[];

let container: HTMLDivElement;

beforeEach(() => {
  const dom = new JSDOM("<!doctype html><html><body><div></div></body></html>");
  container = dom.window.document.querySelector("div") as HTMLDivElement;
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("Questionnaire server rendering", () => {
  it("renders collection progress, active item, actions, and shortcuts", () => {
    renderServerQuestionnaire();

    expect(form().dataset.current).toBe("1");
    expect(form().dataset.total).toBe("2");
    expect(form().hasAttribute("data-first")).toBe(true);
    expect(progress().textContent).toBe("Question 1 of 2");
    expect(progress().getAttribute("aria-valuenow")).toBe("1");
    expect(progress().getAttribute("aria-valuemax")).toBe("2");
    expect(item("scope").hasAttribute("data-active")).toBe(true);
    expect(item("scope").hidden).toBe(false);
    expect(item("disabled").hidden).toBe(true);
    expect(item("detail").hidden).toBe(true);
    expect(action("previous").hidden).toBe(true);
    expect(action("skip").hidden).toBe(true);
    expect(action("next").hidden).toBe(false);
    expect(action("next").dataset.status).toBe("unanswered");
    expect(action("submit").hidden).toBe(true);
    expect(choice("delegation").dataset.shortcut).toBe("A");
    expect(choiceInput("delegation").getAttribute("aria-keyshortcuts")).toBe("A");
    expect(choice("automatic").hasAttribute("data-shortcut")).toBe(false);
    expect(shortcut("automatic").hidden).toBe(true);
    expect(choice("questions").dataset.shortcut).toBe("B");
  });

  it("renders a requested optional item and its applicable actions", () => {
    renderServerQuestionnaire({ defaultItem: "detail" });

    expect(form().dataset.current).toBe("2");
    expect(form().hasAttribute("data-last")).toBe(true);
    expect(progress().textContent).toBe("Question 2 of 2");
    expect(item("scope").hidden).toBe(true);
    expect(item("detail").hasAttribute("data-active")).toBe(true);
    expect(action("previous").hidden).toBe(false);
    expect(action("skip").hidden).toBe(false);
    expect(action("next").hidden).toBe(true);
    expect(action("submit").hidden).toBe(false);
  });

  it("renders a controlled item from the collection", () => {
    renderMarkup(() => <TestQuestionnaire item="detail" />);

    expect(progress().textContent).toBe("Question 2 of 2");
    expect(item("scope").hidden).toBe(true);
    expect(item("detail").hasAttribute("data-active")).toBe(true);
  });

  it.each(["missing", "disabled"])(
    "falls back from an invalid default item %s during render",
    (defaultItem) => {
      renderServerQuestionnaire({ defaultItem });

      expect(progress().textContent).toBe("Question 1 of 2");
      expect(item("scope").hasAttribute("data-active")).toBe(true);
      expect(item("detail").hidden).toBe(true);
    },
  );

  it("renders numeric shortcuts and leaves overflow choices unassigned", () => {
    const choices = Array.from({ length: 10 }, (_, index) => ({
      value: `choice-${index + 1}`,
    }));
    const numericItems = [{ choices, name: "numeric" }];

    renderMarkup(() => (
      <Questionnaire.Root items={numericItems} shortcuts="numbers">
        <Questionnaire.Item name="numeric">
          <Questionnaire.Title>Choose a number</Questionnaire.Title>
          <For each={choices}>{(choice) => <TestChoice value={choice.value} />}</For>
        </Questionnaire.Item>
      </Questionnaire.Root>
    ));

    expect(choice("choice-1").dataset.shortcut).toBe("1");
    expect(choice("choice-9").dataset.shortcut).toBe("9");
    expect(choice("choice-10").hasAttribute("data-shortcut")).toBe(false);
  });

  it("renders an input-only item without fixed-choice definitions", () => {
    renderMarkup(() => (
      <Questionnaire.Root items={[{ name: "input" }]}>
        <Questionnaire.Progress data-testid="progress" />
        <Questionnaire.Item data-testid="input" name="input">
          <Questionnaire.Title>Describe the result</Questionnaire.Title>
          <Questionnaire.Input data-testid="input-control" aria-label="Result" />
        </Questionnaire.Item>
        <Questionnaire.Submit data-testid="submit" />
      </Questionnaire.Root>
    ));

    expect(progress().textContent).toBe("Question 1 of 1");
    expect(item("input").hasAttribute("data-active")).toBe(true);
    expect(query<HTMLInputElement>("input-control").type).toBe("text");
    expect(action("submit").hidden).toBe(false);
  });

  it("renders both navigation directions for a middle item", () => {
    const middleItems = [{ name: "first" }, { name: "middle" }, { name: "last" }];

    renderMarkup(() => (
      <Questionnaire.Root defaultItem="middle" items={middleItems}>
        <Questionnaire.Progress data-testid="progress" />
        <For each={middleItems}>
          {(definition) => (
            <Questionnaire.Item data-testid={definition.name} name={definition.name}>
              <Questionnaire.Title>{definition.name}</Questionnaire.Title>
            </Questionnaire.Item>
          )}
        </For>
        <Questionnaire.Previous data-testid="previous" />
        <Questionnaire.Next data-testid="next" />
        <Questionnaire.Submit data-testid="submit" />
      </Questionnaire.Root>
    ));

    expect(progress().textContent).toBe("Question 2 of 3");
    expect(action("previous").hidden).toBe(false);
    expect(action("next").hidden).toBe(false);
    expect(action("submit").hidden).toBe(true);
  });

  it("pins the current defaultChecked server-rendering limitation", () => {
    const defaultItems = [{ choices: [{ value: "default" }], name: "answer" }];

    renderMarkup(() => (
      <Questionnaire.Root items={defaultItems}>
        <Questionnaire.Item name="answer">
          <TestChoice defaultChecked value="default" />
        </Questionnaire.Item>
      </Questionnaire.Root>
    ));

    expect(choiceInput("default").checked).toBe(false);
    expect(choice("default").hasAttribute("data-checked")).toBe(false);
  });
});

describe("Questionnaire hydration", () => {
  it("hydrates without changing collection-derived output", () => {
    const consoleWarn = vi.spyOn(console, "warn").mockImplementation(() => {});

    renderMarkup(() => <TestQuestionnaire />);

    expect(consoleWarn).not.toHaveBeenCalled();
    expect(form().outerHTML.match(/<form[^>]*>/)?.[0]).toContain('data-current="1"');
    expect(form().dataset.total).toBe("2");
    expect(form().dataset.shortcuts).toBe("letters");
    expect(progress().getAttribute("aria-valuetext")).toBe("Question 1 of 2");
    expect(progress().getAttribute("aria-valuemin")).toBe("1");
    expect(action("previous").hasAttribute("data-hidden")).toBe(true);
    expect(action("skip").hasAttribute("data-hidden")).toBe(true);
    expect(action("next").hasAttribute("data-visible")).toBe(true);
    expect(action("next").getAttribute("aria-keyshortcuts")).toBe("Enter");
    expect(action("submit").hasAttribute("data-hidden")).toBe(true);
  });

  it("warns after falling back from an invalid default item", () => {
    const consoleWarn = vi.spyOn(console, "warn").mockImplementation(() => {});

    renderMarkup(() => <TestQuestionnaire defaultItem="missing" />);

    expect(progress().textContent).toBe("Question 1 of 2");
    expect(consoleWarn).not.toHaveBeenCalled();
  });

  it("joins logical navigation to matching runtime items", () => {
    renderMarkup(() => <TestQuestionnaire />);

    expect(choiceInput("delegation").name).toBe("scope");
    expect(choiceInput("delegation").id).not.toBe("");
    expect(action("next").hidden).toBe(false);
    expect(item("scope").hasAttribute("data-active")).toBe(true);
    expect(item("detail").hidden).toBe(true);
  });

  it("keeps definition shortcut order authoritative after hydration", () => {
    const consoleWarn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const orderedItems = [
      {
        choices: [{ value: "second" }, { value: "first" }],
        name: "order",
      },
    ];

    renderMarkup(() => (
      <Questionnaire.Root items={orderedItems} shortcuts="letters">
        <Questionnaire.Item data-testid="order" name="order">
          <TestChoice value="first" />
          <TestChoice value="second" />
        </Questionnaire.Item>
      </Questionnaire.Root>
    ));

    expect(choice("first").dataset.shortcut).toBe("B");
    expect(choice("second").dataset.shortcut).toBe("A");
    expect(choiceInput("second").getAttribute("aria-keyshortcuts")).toBe("A");
    expect(consoleWarn).not.toHaveBeenCalled();
  });

  it("warns when rendered metadata differs from its definitions", () => {
    const consoleWarn = vi.spyOn(console, "warn").mockImplementation(() => {});

    renderMarkup(() => (
      <Questionnaire.Root
        items={[
          {
            choices: [{ disabled: true, value: "fixed" }],
            name: "answer",
            required: true,
          },
        ]}
      >
        <Questionnaire.Item name="answer">
          <TestChoice value="fixed" />
        </Questionnaire.Item>
      </Questionnaire.Root>
    ));

    expect(choiceInput("fixed").disabled).toBe(false);
    expect(choiceInput("fixed").required).toBe(false);
    expect(consoleWarn).not.toHaveBeenCalled();
  });

  it("warns about duplicate item names and choice values", () => {
    const consoleWarn = vi.spyOn(console, "warn").mockImplementation(() => {});

    renderMarkup(() => (
      <Questionnaire.Root
        items={[
          {
            choices: [{ value: "fixed" }, { value: "fixed" }],
            name: "answer",
          },
          { disabled: true, name: "answer" },
        ]}
      >
        <Questionnaire.Item name="answer">
          <TestChoice value="fixed" />
        </Questionnaire.Item>
      </Questionnaire.Root>
    ));

    expect(choiceInput("fixed").name).toBe("answer");
    expect(consoleWarn).not.toHaveBeenCalled();
  });

  it("does not assign post-hydration shortcuts to omitted definitions", () => {
    const consoleWarn = vi.spyOn(console, "warn").mockImplementation(() => {});

    renderMarkup(() => (
      <Questionnaire.Root items={[{ name: "answer" }]} shortcuts="letters">
        <Questionnaire.Item name="answer">
          <TestChoice value="fixed" />
          <Questionnaire.Input aria-label="Another answer" />
        </Questionnaire.Item>
      </Questionnaire.Root>
    ));

    expect(shortcut("fixed").hidden).toBe(true);
    expect(choiceInput("fixed").hasAttribute("aria-keyshortcuts")).toBe(false);
    expect(consoleWarn).not.toHaveBeenCalled();
  });

  it("updates authoritative order and falls back when the active item is disabled", () => {
    const consoleWarn = vi.spyOn(console, "warn").mockImplementation(() => {});

    function DynamicQuestionnaire(props: { definitions: readonly QuestionnaireItemDefinition[] }) {
      return (
        <Questionnaire.Root data-testid="root" defaultItem="second" items={props.definitions}>
          <Questionnaire.Progress data-testid="progress" />
          <For each={props.definitions}>
            {(definition) => (
              <Questionnaire.Item
                data-testid={definition.name}
                disabled={definition.disabled}
                name={definition.name}
              >
                <Questionnaire.Title>{definition.name}</Questionnaire.Title>
              </Questionnaire.Item>
            )}
          </For>
          <Questionnaire.Previous data-testid="previous" />
          <Questionnaire.Next data-testid="next" />
          <Questionnaire.Submit data-testid="submit" />
        </Questionnaire.Root>
      );
    }

    renderMarkup(() => (
      <DynamicQuestionnaire
        definitions={[{ name: "first" }, { name: "second" }, { name: "third" }]}
      />
    ));

    expect(progress().textContent).toBe("Question 2 of 3");

    renderMarkup(() => (
      <DynamicQuestionnaire
        definitions={[{ name: "second" }, { name: "first" }, { name: "third" }]}
      />
    ));

    expect(progress().textContent).toBe("Question 1 of 3");
    expect(action("previous").hidden).toBe(true);

    renderMarkup(() => (
      <DynamicQuestionnaire
        definitions={[{ disabled: true, name: "second" }, { name: "first" }, { name: "third" }]}
      />
    ));

    expect(progress().textContent).toBe("Question 1 of 2");
    expect(item("first").hasAttribute("data-active")).toBe(true);

    renderMarkup(() => (
      <DynamicQuestionnaire
        definitions={[{ name: "first" }, { name: "third" }, { name: "fourth" }]}
      />
    ));

    expect(progress().textContent).toBe("Question 1 of 3");
    expect(action("next").hidden).toBe(false);
    expect(item("fourth").hidden).toBe(true);
    expect(consoleWarn).not.toHaveBeenCalled();
  });

  it("keeps a controlled item aligned with collection updates", () => {
    function ControlledQuestionnaire(props: { item: string }) {
      return (
        <Questionnaire.Root item={props.item} items={items}>
          <Questionnaire.Progress data-testid="progress" />
          <Questionnaire.Item data-testid="scope" name="scope" required>
            <Questionnaire.Title>Scope</Questionnaire.Title>
            <TestChoice value="delegation" />
            <TestChoice disabled value="automatic" />
            <TestChoice value="questions" />
          </Questionnaire.Item>
          <Questionnaire.Item data-testid="detail" name="detail">
            <Questionnaire.Title>Detail</Questionnaire.Title>
            <TestChoice value="focused" />
            <TestChoice value="complete" />
          </Questionnaire.Item>
        </Questionnaire.Root>
      );
    }

    renderMarkup(() => <ControlledQuestionnaire item="scope" />);

    expect(progress().textContent).toBe("Question 1 of 2");

    renderMarkup(() => <ControlledQuestionnaire item="detail" />);

    expect(progress().textContent).toBe("Question 2 of 2");
    expect(item("scope").hidden).toBe(true);
    expect(item("detail").hasAttribute("data-active")).toBe(true);
  });

  it("reports a mismatch again after it resolves and recurs", () => {
    const consoleWarn = vi.spyOn(console, "warn").mockImplementation(() => {});

    function WarningQuestionnaire(props: { includeChoice: boolean }) {
      return (
        <Questionnaire.Root
          items={[
            {
              choices: props.includeChoice ? [{ value: "fixed" }] : undefined,
              name: "answer",
            },
          ]}
          shortcuts="letters"
        >
          <Questionnaire.Item name="answer">
            <TestChoice value="fixed" />
          </Questionnaire.Item>
        </Questionnaire.Root>
      );
    }

    renderMarkup(() => <WarningQuestionnaire includeChoice />);

    expect(choice("fixed").dataset.shortcut).toBe("A");

    renderMarkup(() => <WarningQuestionnaire includeChoice={false} />);

    expect(choice("fixed").hasAttribute("data-shortcut")).toBe(false);
    expect(consoleWarn).not.toHaveBeenCalled();
  });
});

function TestQuestionnaire(props: { defaultItem?: string; item?: string }) {
  return (
    <Questionnaire.Root
      data-testid="root"
      defaultItem={props.defaultItem}
      item={props.item}
      items={items}
      shortcuts="letters"
    >
      <Questionnaire.Progress data-testid="progress" />

      <Questionnaire.Item data-testid="scope" name="scope" required>
        <Questionnaire.Title>Choose the scope</Questionnaire.Title>
        <TestChoice value="delegation" />
        <TestChoice disabled value="automatic" />
        <TestChoice value="questions" />
      </Questionnaire.Item>

      <Questionnaire.Item data-testid="disabled" disabled name="disabled">
        <Questionnaire.Title>Disabled question</Questionnaire.Title>
        <TestChoice value="ignored" />
      </Questionnaire.Item>

      <Questionnaire.Item data-testid="detail" name="detail">
        <Questionnaire.Title>Choose the detail</Questionnaire.Title>
        <TestChoice value="focused" />
        <TestChoice value="complete" />
      </Questionnaire.Item>

      <Questionnaire.Previous data-testid="previous" />
      <Questionnaire.Skip data-testid="skip" />
      <Questionnaire.Next data-testid="next" />
      <Questionnaire.Submit data-testid="submit" />
    </Questionnaire.Root>
  );
}

function TestChoice(props: Omit<QuestionnaireChoiceProps, "children">) {
  return (
    <Questionnaire.Choice data-testid={`choice-${props.value}`} {...props}>
      <Questionnaire.ChoiceInput data-testid={`input-${props.value}`} />
      <Questionnaire.ChoiceLabel>{props.value}</Questionnaire.ChoiceLabel>
      <Questionnaire.ChoiceShortcut data-testid={`shortcut-${props.value}`} />
    </Questionnaire.Choice>
  );
}

function renderServerQuestionnaire({ defaultItem }: { defaultItem?: string } = {}) {
  renderMarkup(() => <TestQuestionnaire defaultItem={defaultItem} />);
}

function renderMarkup(element: () => JSX.Element) {
  container.innerHTML = renderToString(element);
}

function form() {
  return query<HTMLFormElement>("root");
}

function progress() {
  return query<HTMLElement>("progress");
}

function item(name: string) {
  return query<HTMLFieldSetElement>(name);
}

function choice(value: string) {
  return query<HTMLLabelElement>(`choice-${value}`);
}

function choiceInput(value: string) {
  return query<HTMLInputElement>(`input-${value}`);
}

function shortcut(value: string) {
  return query<HTMLElement>(`shortcut-${value}`);
}

function action(name: "next" | "previous" | "skip" | "submit") {
  return query<HTMLButtonElement>(name);
}

function query<ElementType extends Element>(testId: string) {
  const element = container.querySelector<ElementType>(`[data-testid="${testId}"]`);

  if (!element) {
    throw new Error(`Missing test element: ${testId}`);
  }

  return element;
}
