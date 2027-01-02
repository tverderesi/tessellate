export const traceExample = `import { TraceLog, type TraceEntry } from "@tverderesi/tessellate/trace";
import "@tverderesi/tessellate/styles/trace.css";

const events: TraceEntry[] = [
  { id: "report", title: "Read build report", description: "180 ms", details: "12 tasks listed." },
  { id: "checks", title: "Run component checks", status: "running", description: "3 checks" },
  { id: "summary", title: "Prepare summary", status: "pending" }
];

export function Example() {
  return <TraceLog label="Build activity" entries={events} />;
}`;
