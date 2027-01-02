// Adapted from MIT shadcn/ui Base Nova at 9e3d25c63d68a5ea920675164d574a1a7b495029.
// Upstream license: styles/shadcn-upstream-LICENSE.md.
"use client";

import * as React from "react";
import { ChevronRight, Check, CircleAlert, CircleDashed, LoaderCircle } from "lucide-react";
import { cn } from "./utils.js";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "./collapsible.js";

export type TraceStatus = "running" | "error" | "pending";

function Trace({ className, ...props }: React.ComponentProps<"div">) {
  return <div {...props} data-slot="trace" className={cn("ds-trace",className)} />;
}
function TraceLine({ className,status,...props }: React.ComponentProps<"span"> & {status?:TraceStatus}) {
  return <span {...props} data-slot="trace-line" data-status={status} className={cn("ds-trace-line",className)} />;
}
function TraceIcon({ className,...props }:React.ComponentProps<"span">) {
  return <span {...props} data-slot="trace-icon" aria-hidden="true" className={cn("ds-trace-icon",className)} />;
}
function TraceTitle({ className,...props }:React.ComponentProps<"span">) {
  return <span {...props} data-slot="trace-title" className={cn("ds-trace-title",className)} />;
}
function TraceDescription({ className,...props }:React.ComponentProps<"span">) {
  return <span {...props} data-slot="trace-description" className={cn("ds-trace-description",className)} />;
}
type CollapsibleProps = Omit<React.ComponentProps<typeof Collapsible>,"open"> &
  ({open?:undefined}|{open:boolean;onOpenChange:NonNullable<React.ComponentProps<typeof Collapsible>["onOpenChange"]>});
function TraceCollapsible({ className,...props }:CollapsibleProps) {
  return <Collapsible {...props} data-slot="trace-collapsible" className={cn("ds-trace-collapsible",className)} />;
}
function TraceCollapsibleTrigger({ className,children,...props }:Omit<React.ComponentProps<typeof CollapsibleTrigger>,"asChild">) {
  return <CollapsibleTrigger type="button" {...props} data-slot="trace-collapsible-trigger" className={cn("ds-trace-trigger",className)}>
    {children}<TraceIcon className="ds-trace-chevron"><ChevronRight/></TraceIcon>
  </CollapsibleTrigger>;
}
function TraceCollapsibleContent({ className,children,...props }:React.ComponentProps<typeof CollapsibleContent>) {
  return <CollapsibleContent {...props} data-slot="trace-collapsible-content" className="ds-trace-content">
    <div data-slot="trace-collapsible-content-inner" className={cn("ds-trace-content-inner",className)}>{children}</div>
  </CollapsibleContent>;
}

export type TraceEntry = {
  id:string;
  title:string;
  status?:TraceStatus;
  description?:React.ReactNode;
  icon?:React.ReactNode;
  details?:React.ReactNode;
  defaultOpen?:boolean;
};
export type TraceLogProps = Omit<React.ComponentProps<typeof Trace>,"children"|"role"> & {
  entries:readonly TraceEntry[];
  label:string;
  statusLabels?:Partial<Record<TraceStatus|"complete",string>>;
  emptyText?:React.ReactNode;
};
const labels={running:"Running",error:"Error",pending:"Pending",complete:"Complete"};
const icons={running:LoaderCircle,error:CircleAlert,pending:CircleDashed,complete:Check};
/** Render app-provided observable events. No inference, telemetry, tool calls or transport. */
function TraceLog({ entries,label,statusLabels,emptyText="No activity yet.",...props }:TraceLogProps) {
  if(!entries.length)return <Trace {...props}><p role="status" className="ds-trace-empty">{emptyText}</p></Trace>;
  return <Trace {...props} role="list" aria-label={label}>{entries.map(entry=>{
    const state=entry.status??"complete",Icon=icons[state];
    const statusLabel=statusLabels?.[state]??labels[state];
    const row=<TraceLine status={entry.status}>
      <TraceIcon>{entry.icon??<Icon className={state==="running"?"ds-trace-spinner":undefined}/>}</TraceIcon>
      <TraceTitle>{entry.title}</TraceTitle>
      <TraceDescription>{statusLabel}{entry.description!=null&&<> · {entry.description}</>}</TraceDescription>
    </TraceLine>;
    return <div key={entry.id} role="listitem" data-trace-entry={entry.id}>
      {entry.details==null?row:<TraceCollapsible defaultOpen={entry.defaultOpen}>
        <TraceCollapsibleTrigger>{row}</TraceCollapsibleTrigger>
        <TraceCollapsibleContent>{entry.details}</TraceCollapsibleContent>
      </TraceCollapsible>}
    </div>;
  })}</Trace>;
}

export {Trace,TraceLine,TraceIcon,TraceTitle,TraceDescription,TraceCollapsible,TraceCollapsibleTrigger,TraceCollapsibleContent,TraceLog};
