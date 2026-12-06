export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export function buildMessages(
  history: ChatMessage[],
  userText: string
): ChatMessage[] {
  return [...history, { role: "user", content: userText }];
}
