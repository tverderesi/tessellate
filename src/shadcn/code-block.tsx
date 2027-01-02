// Adapted from the MIT shadcn/ui Base Code Block at 9e3d25c63d68a5ea920675164d574a1a7b495029.
// See styles/shadcn-upstream-LICENSE.md.
"use client";

import * as React from "react";
import { CheckIcon, CopyIcon, WrapTextIcon } from "lucide-react";
import { Button } from "./button.js";
import { cn } from "./utils.js";

export type CodeBlockProps = React.ComponentProps<"div"> & {
  variant?: "default" | "destructive";
  size?: "default" | "sm";
};
export type CodeBlockLineVariant = "default" | "added" | "removed" | "highlighted";

export function CodeBlock({ variant = "default", size = "default", className, ...props }: CodeBlockProps) {
  return <div data-slot="code-block" data-variant={variant} data-size={size}
    className={cn("ds-code-block", className)} {...props} />;
}
export function CodeBlockHeader({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="code-block-header" className={cn("ds-code-block-header", className)} {...props} />;
}
export function CodeBlockTitle({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="code-block-title" className={cn("ds-code-block-title", className)} {...props} />;
}
export function CodeBlockActions({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="code-block-actions" className={cn("ds-code-block-actions", className)} {...props} />;
}
export function CodeBlockFooter({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="code-block-footer" className={cn("ds-code-block-footer", className)} {...props} />;
}

type CopyState = "idle" | "pending" | "copied" | "failed";
export type CodeBlockCopyButtonProps = Omit<React.ComponentProps<typeof Button>, "value" | "children"> & {
  value: string;
  copyLabel?: string;
  copiedLabel?: string;
  failedLabel?: string;
  onCopySuccess?: (value: string) => void;
  onCopyError?: () => void;
};

export function CodeBlockCopyButton({
  value, copyLabel = "Copy", copiedLabel = "Copied", failedLabel = "Copy failed",
  onCopySuccess, onCopyError, onClick, className, intent = "ghost", size = "icon-xs", ...props
}: CodeBlockCopyButtonProps) {
  const [state, setState] = React.useState<CopyState>("idle");
  const request = React.useRef(0);
  const pending = React.useRef(false);

  // Results for an obsolete value cannot advertise success for a new snippet.
  React.useEffect(() => {
    request.current++;
    pending.current = false;
    setState("idle");
    return () => { request.current++; pending.current = false; };
  }, [value]);
  React.useEffect(() => {
    if (state !== "copied" && state !== "failed") return;
    const timer = setTimeout(() => setState("idle"), 2000);
    return () => clearTimeout(timer);
  }, [state]);

  const label = state === "copied" ? copiedLabel : state === "failed" ? failedLabel : copyLabel;
  async function copy(event: React.MouseEvent<HTMLButtonElement>) {
    onClick?.(event);
    if (event.defaultPrevented || pending.current) return;
    const operation = ++request.current;
    pending.current = true;
    setState("pending");
    try {
      if (!navigator.clipboard) throw new Error("Clipboard unavailable");
      await navigator.clipboard.writeText(value);
    } catch {
      if (operation === request.current) {
        pending.current = false;
        setState("failed");
        onCopyError?.();
      }
      return;
    }
    if (operation === request.current) {
      pending.current = false;
      setState("copied");
      onCopySuccess?.(value);
    }
  }

  return <>
    <Button type="button" data-slot="code-block-copy-button" data-copied={state === "copied" || undefined}
      data-copy-state={state} intent={intent} size={size} className={cn("ds-code-block-copy-button", className)}
      aria-label={label} aria-busy={state === "pending" || undefined} onClick={copy} {...props}>
      {state === "copied" ? <CheckIcon aria-hidden="true" /> : <CopyIcon aria-hidden="true" />}
    </Button>
    <span className="ds-code-block-announcement" aria-live="polite">
      {state === "copied" || state === "failed" ? label : ""}
    </span>
  </>;
}

export type CodeBlockContentProps = React.ComponentProps<"pre"> & {
  wrap?: boolean;
  lineNumbers?: boolean;
  startLine?: number;
};

export function CodeBlockContent({
  className, children, style, wrap = false, lineNumbers = false, startLine = 1, ...props
}: CodeBlockContentProps) {
  const first = Number.isSafeInteger(startLine) && startLine > 0 ? startLine : 1;
  const lines = lineNumbers && typeof children === "string"
    ? children.replace(/\r\n/g, "\n").replace(/\n$/, "").split("\n")
    : null;
  return <pre data-slot="code-block-content" data-wrap={wrap || undefined}
    data-numbered={lineNumbers || undefined} dir="ltr" tabIndex={0} role="region" aria-label="Code"
    style={{ counterReset: "line " + (first - 1), ...style }}
    className={cn("ds-code-block-content", className)} {...props}>
    <code data-slot="code-block-code">
      {lines ? lines.map((line, index) => <CodeBlockLine key={index}>{line}</CodeBlockLine>) : children}
    </code>
  </pre>;
}

export function CodeBlockLine({ className, variant = "default", variantLabel, children, ...props }:
  React.ComponentProps<"span"> & { variant?: CodeBlockLineVariant; variantLabel?: string }) {
  const empty = children === undefined || children === null || children === "" ||
    (Array.isArray(children) && children.length === 0);
  return <span data-slot="code-block-line" data-variant={variant}
    className={cn("ds-code-block-line", className)} {...props}>
    <span data-slot="code-block-line-marker" aria-hidden="true" />
    {(variant === "added" || variant === "removed" || variant === "highlighted") &&
      <span className="ds-code-block-announcement" style={{ userSelect: "none" }}>{variantLabel ?? (variant === "added" ? "Added line: " : variant === "removed" ? "Removed line: " : "Highlighted line: ")}</span>}
    <span data-slot="code-block-line-content">{empty ? "\n" : children}</span>
  </span>;
}

export type CodeSnippetProps = Omit<CodeBlockProps, "title" | "children"> & {
  code: string;
  title?: React.ReactNode;
  lines?: ReadonlyArray<{ content: React.ReactNode; variant?: CodeBlockLineVariant; variantLabel?: string }>;
  lineNumbers?: boolean;
  startLine?: number;
  wrap?: boolean;
  onWrapChange?: (wrap: boolean) => void;
  wrapLabel?: string;
  contentLabel?: string;
  copy?: boolean;
  copyLabel?: string;
  copiedLabel?: string;
  failedLabel?: string;
  onCopySuccess?: (value: string) => void;
  onCopyError?: () => void;
  actions?: React.ReactNode;
};

/** Convenience composition; source text and optional formatted lines have separate purposes. */
export function CodeSnippet({
  code, title, lines, lineNumbers = true, startLine, wrap = false, onWrapChange,
  wrapLabel = "Wrap lines", contentLabel = "Code", copy = true, copyLabel, copiedLabel, failedLabel,
  onCopySuccess, onCopyError, actions, ...props
}: CodeSnippetProps) {
  const controls = (copy || onWrapChange || actions) && <CodeBlockActions>
    {onWrapChange && <Button type="button" size="icon-xs" intent="ghost"
      aria-label={wrapLabel} aria-pressed={wrap} onClick={() => onWrapChange(!wrap)}>
      <WrapTextIcon aria-hidden="true" />
    </Button>}
    {actions}
    {copy && <CodeBlockCopyButton value={code} copyLabel={copyLabel} copiedLabel={copiedLabel}
      failedLabel={failedLabel} onCopySuccess={onCopySuccess} onCopyError={onCopyError} />}
  </CodeBlockActions>;
  return <CodeBlock {...props}>
    {title ? <CodeBlockHeader><CodeBlockTitle>{title}</CodeBlockTitle>{controls}</CodeBlockHeader> : controls}
    <CodeBlockContent wrap={wrap} lineNumbers={lineNumbers} startLine={startLine} aria-label={contentLabel}>
      {lines ? lines.map((line, index) => <CodeBlockLine key={index} variant={line.variant} variantLabel={line.variantLabel}>{line.content}</CodeBlockLine>) : code}
    </CodeBlockContent>
  </CodeBlock>;
}
