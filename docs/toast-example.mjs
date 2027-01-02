export const toastArgs = {
  type: "default",
  title: "Event has been created",
  description: "Sunday, December 03, 2023 at 9:00 AM",
  triggerLabel: "Show toast",
};
export const toastExample = `import { ToastProvider, Toaster, useToastManager } from "@tverderesi/tessellate/toast";
import "@tverderesi/tessellate/styles/button.css";
import "@tverderesi/tessellate/styles/toast.css";

function Example() {
  const { add } = useToastManager();
  return <button onClick={() => add({ type: "${toastArgs.type}", title: "${toastArgs.title}",
    description: "${toastArgs.description}" })}>${toastArgs.triggerLabel}</button>;
}
export function App() {
  return <ToastProvider><Example /><Toaster label="Notifications" closeLabel="Dismiss toast" /></ToastProvider>;
}`;
