import ReactMarkdown, { type Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkBreaks from 'remark-breaks';
import { Typography, type TypographyProps } from './shadcn/typography.js';

/** Render Markdown as semantic, themed HTML. Raw HTML and automatic media loads are excluded by default. */
export type MarkdownContentProps = Omit<TypographyProps, 'children' | 'dangerouslySetInnerHTML'> & {
  markdown: string;
  preserveLineBreaks?: boolean;
  allowImages?: boolean;
  externalLinksInNewTab?: boolean;
  tableScrollLabel?: string;
  imagePlaceholder?: string;
  completedTaskLabel?: string;
  incompleteTaskLabel?: string;
};

export function MarkdownContent({
  markdown, preserveLineBreaks = false, allowImages = false,
  externalLinksInNewTab = true, tableScrollLabel = 'Scrollable table',
  imagePlaceholder = 'Image omitted', completedTaskLabel = 'Completed task',
  incompleteTaskLabel = 'Incomplete task', className, ...props
}: MarkdownContentProps) {
  const components: Components = {
    a: ({ node: _node, href, children, ...rest }) => {
      if (!href) return <span>{children}</span>;
      const external = /^(?:https?:)?\/\//i.test(href);
      return <a {...rest} href={href} rel={external ? 'noopener noreferrer' : undefined}
        target={external && externalLinksInNewTab ? '_blank' : undefined}>{children}</a>;
    },
    img: ({ node: _node, src, alt, title }) => allowImages && src
      ? <img src={src} alt={alt ?? ''} title={title} loading="lazy" referrerPolicy="no-referrer" />
      : <span className="ds-markdown-image-placeholder">{alt || imagePlaceholder}</span>,
    input: ({ node: _node, checked, ...input }) =>
      <input {...input} checked={checked} disabled aria-label={checked ? completedTaskLabel : incompleteTaskLabel} />,
    table: ({ node: _node, ...table }) =>
      <div className="typeset-scroll" tabIndex={0} role="region" aria-label={tableScrollLabel}>
        <table {...table} />
      </div>,
    pre: ({ node: _node, ...pre }) => <pre {...pre} tabIndex={0} />,
  };
  return <Typography {...props} className={['ds-markdown-content', className].filter(Boolean).join(' ')}>
    <ReactMarkdown skipHtml remarkPlugins={preserveLineBreaks ? [remarkGfm, remarkBreaks] : [remarkGfm]} components={components}>
      {markdown}
    </ReactMarkdown>
  </Typography>;
}
