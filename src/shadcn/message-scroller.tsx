// Adapted from shadcn/ui Base Rhea, 9e3d25c63d68a5ea920675164d574a1a7b495029.
// Upstream MIT notice: styles/shadcn-upstream-LICENSE.md.
"use client";

import * as React from "react";
import { MessageScroller as Primitive, useMessageScroller, useMessageScrollerScrollable,
  useMessageScrollerVisibility } from "@shadcn/react/message-scroller";
import { ArrowDown, ArrowUp } from "lucide-react";
import { Button } from "./button.js";
import { cn } from "./utils.js";

const MessageScrollerProvider = Primitive.Provider;
function MessageScroller({ className, ...props }: React.ComponentProps<typeof Primitive.Root>) {
  return <Primitive.Root {...props} data-slot="message-scroller"
    className={cn("ds-message-scroller", className)} />;
}

function MessageScrollerViewport({ className, ...props }: React.ComponentProps<typeof Primitive.Viewport>) {
  return <Primitive.Viewport {...props} data-slot="message-scroller-viewport"
    className={cn("ds-message-scroller-viewport", className)} />;
}

function MessageScrollerContent({ className, ...props }: React.ComponentProps<typeof Primitive.Content>) {
  return <Primitive.Content {...props} data-slot="message-scroller-content"
    className={cn("ds-message-scroller-content", className)} />;
}

function MessageScrollerItem({ className, scrollAnchor = false, ...props }: React.ComponentProps<typeof Primitive.Item>) {
  return <Primitive.Item {...props} scrollAnchor={scrollAnchor} data-slot="message-scroller-item"
    className={cn("ds-message-scroller-item", className)} />;
}

type ButtonProps = React.ComponentProps<typeof Primitive.Button> &
  Pick<React.ComponentProps<typeof Button>, "intent" | "size"> & { label?: string };

function MessageScrollerButton({ className, direction = "end", render, children, label,
  intent = "outline", size = "icon-sm", ...props }: ButtonProps) {
  const Icon = direction === "end" ? ArrowDown : ArrowUp;
  return <Primitive.Button {...props} data-slot="message-scroller-button" direction={direction}
    data-direction={direction} className={cn("ds-message-scroller-button", className)}
    render={render ?? <Button intent={intent} size={size} />}>
    {children ?? <><Icon aria-hidden="true" /><span className="sr-only">
      {label ?? (direction === "end" ? "Scroll to end" : "Scroll to start")}
    </span></>}
  </Primitive.Button>;
}

type MessageTranscriptProps<T> = Omit<React.ComponentProps<typeof Primitive.Root>, "children"> & {
  messages: readonly T[];
  getMessageId: (message: T) => string;
  renderMessage: (message: T) => React.ReactNode;
  isAnchor?: (message: T) => boolean;
  label?: string;
  busy?: boolean;
  showJumpToLatest?: boolean;
  jumpToLatestLabel?: string;
  viewportProps?: Omit<React.ComponentProps<typeof MessageScrollerViewport>, "children" | "aria-label">;
};

/** Data-driven composition inside an existing MessageScrollerProvider.
 * App owns records, transport, streaming, and anchor selection. */
function MessageTranscript<T>({ messages, getMessageId, renderMessage, isAnchor,
  label = "Messages", busy = false, showJumpToLatest = true, jumpToLatestLabel,
  viewportProps, ...props }: MessageTranscriptProps<T>) {
  return <MessageScroller {...props}>
    <MessageScrollerViewport {...viewportProps} aria-label={label}>
      <MessageScrollerContent aria-busy={busy}>
        {messages.map(message => {
          const id = getMessageId(message);
          return <MessageScrollerItem key={id} messageId={id} scrollAnchor={isAnchor?.(message) ?? false}>
            {renderMessage(message)}
          </MessageScrollerItem>;
        })}
      </MessageScrollerContent>
    </MessageScrollerViewport>
    {showJumpToLatest && <MessageScrollerButton label={jumpToLatestLabel} />}
  </MessageScroller>;
}

export { MessageScrollerProvider, MessageScroller, MessageScrollerViewport, MessageScrollerContent,
  MessageScrollerItem, MessageScrollerButton, MessageTranscript, useMessageScroller,
  useMessageScrollerScrollable, useMessageScrollerVisibility };
export type { MessageTranscriptProps };
export type { MessageScrollerDefaultScrollPosition, MessageScrollerScrollAlign, MessageScrollerScrollOptions,
  MessageScrollerScrollable, MessageScrollerVisibilityState } from "@shadcn/react/message-scroller";
