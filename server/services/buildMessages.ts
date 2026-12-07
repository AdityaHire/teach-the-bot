export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export function buildMessages(
  history: ChatMessage[],
  userText: string
): ChatMessage[] {
  return [...history, { role: "user", content: userText }];
}

export function withSystem(
  prompt: string,
  messages: ChatMessage[]
): ChatMessage[] {
  return [{ role: "system", content: prompt }, ...messages];
}
