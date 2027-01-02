export const messageScrollerExample = `import { MessageScrollerProvider, MessageTranscript } from "@tverderesi/tessellate/message-scroller";
import { Message, MessageContent } from "@tverderesi/tessellate/message";
import { Bubble, BubbleContent } from "@tverderesi/tessellate/bubble";
import "@tverderesi/tessellate/styles/message-scroller.css";

const messages = [
  { id: "1", role: "user", text: "Can we review the plan?" },
  { id: "2", role: "assistant", text: "Of course. Let's start with the outline." },
];

export function Transcript() {
  return <div style={{ height: 360 }}>
    <MessageScrollerProvider autoScroll defaultScrollPosition="last-anchor">
      <MessageTranscript messages={messages} label="Conversation" getMessageId={message => message.id}
        isAnchor={message => message.role === "user"}
        renderMessage={message => <Message align={message.role === "user" ? "end" : "start"}>
          <MessageContent><Bubble intent={message.role === "user" ? "outline" : "muted"}>
            <BubbleContent>{message.text}</BubbleContent>
          </Bubble></MessageContent>
        </Message>} />
    </MessageScrollerProvider>
  </div>;
}`;
