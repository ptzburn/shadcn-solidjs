import { CodeBlock, CodeBlockContent } from "~/registry/ui/code-block.tsx";

const code = `{
  "name": "chat",
  "private": true,
  "scripts": {
    "dev": "vite",
    "build": "vite build"
  }
}`;

export default function CodeBlockLineNumbers() {
  return (
    <div class="w-full max-w-md">
      <CodeBlock>
        <CodeBlockContent lineNumbers>{code}</CodeBlockContent>
      </CodeBlock>
    </div>
  );
}
