import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockHeader,
  CodeBlockTitle,
} from "~/registry/ui/code-block.tsx";

const error = `TypeError: Cannot read properties of undefined (reading 'map')
    at MessageList (src/components/message-list.tsx:18:22)
    at untrack (solid-js/dist/solid.js:412:14)`;

export default function CodeBlockDestructive() {
  return (
    <div class="w-full max-w-md">
      <CodeBlock variant="destructive">
        <CodeBlockHeader>
          <CodeBlockTitle>Error</CodeBlockTitle>
          <CodeBlockActions>
            <CodeBlockCopyButton value={error} />
          </CodeBlockActions>
        </CodeBlockHeader>
        <CodeBlockContent wrap>{error}</CodeBlockContent>
      </CodeBlock>
    </div>
  );
}
