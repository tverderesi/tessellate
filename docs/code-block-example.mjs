// Pinned upstream Base Code Block demo, with a shortened neutral system prompt.
// The sample is text, never executed.
export const codeBlockCode = `import { streamText } from "ai"

export async function POST(request: Request) {
  const { messages } = await request.json()

  const result = streamText({
    model: "example-model",
    system: "Answer in one short paragraph.",
    messages,
  })

  return result.toUIMessageStreamResponse()
}`;
export const codeBlockOutput = "$ pnpm build\n\n✓ Compiled successfully\n✓ Generated static pages";
export const codeBlockArgs = { title: "app/api/chat/route.ts", lineNumbers: true, wrap: false, startLine: 1 };
export const codeBlockExample = `import { useState } from "react";
import { CodeSnippet } from "@tverderesi/tessellate/code-block";
import { useHighlightedCode } from "@tverderesi/tessellate/code-block/highlight";
import "@tverderesi/tessellate/styles/code-block.css";
const code = ${JSON.stringify(codeBlockCode)};
export function Example() {
  const [wrap, setWrap] = useState(false);
  const highlighted = useHighlightedCode(code, "ts");
  return <CodeSnippet title="app/api/chat/route.ts" code={code} wrap={wrap}
    onWrapChange={setWrap} lineNumbers lines={highlighted.map((content, index) => ({
      content, variant: index >= 5 && index <= 9 ? "highlighted" as const : "default" as const,
    }))} />;
}`;
