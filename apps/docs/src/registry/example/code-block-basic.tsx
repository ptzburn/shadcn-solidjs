import { CodeBlock, CodeBlockContent } from "~/registry/ui/code-block.tsx";

const output = `$ pnpm build

> vite build

 ✓ 412 modules transformed.
 ✓ Prerendered 12 routes

dist/index.html                  0.62 kB
dist/assets/index-BqX3Kc9f.css  24.18 kB
dist/assets/index-D1nW7hJ2.js  112.40 kB
 ✓ built in 4.2s`;

export default function CodeBlockBasic() {
  return (
    <div class="w-full max-w-md">
      <CodeBlock>
        <CodeBlockContent>{output}</CodeBlockContent>
      </CodeBlock>
    </div>
  );
}
