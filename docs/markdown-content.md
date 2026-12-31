# MarkdownContent

A theme-aware Markdown renderer for chat transcripts, documentation, model output and other app-supplied text. It composes the existing Typography styles with react-markdown and GitHub-flavored Markdown; it is a Tessellate addition, not a new shadcn coverage entry.

```tsx
import { MarkdownContent } from "@tverderesi/tessellate/markdown-content";
import "@tverderesi/tessellate/styles/markdown-content.css";

<MarkdownContent markdown="# Notes\n\n**Observed evidence**" density="compact" />
```

- Supports headings, emphasis, lists, task lists, tables, quotes, code, links and footnotes. Task indicators are read-only with localizable accessible status labels.
- Raw HTML is ignored and unsafe URL protocols are filtered. Images render as alt text by default, preventing automatic outbound requests from untrusted Markdown. Enable images only when the app authorizes remote loading.
- External links open in a separate tab with noreferrer by default; consumers can configure this. Wide tables and code blocks are keyboard focusable and horizontally scrollable.
- Preserve chat-style line breaks via preserveLineBreaks. The default follows CommonMark.
- Themes use existing Typography variables; app owns the data, persistence, content authorization, and any syntax highlighting.
