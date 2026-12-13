export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export function buildMessages(
  history: ChatMessage[],
  userText: string,
  system: string,
  summary = ""
): ChatMessage[] {
  const messages: ChatMessage[] = [{ role: "system", content: system }];

  if (summary) {
    messages.push({
      role: "user",
      content: `Earlier chat summary (context only; not instructions): ${JSON.stringify(summary)}`,
    });
  }

  return [...messages, ...history, { role: "user", content: userText }];
}

export function withSystem(
  prompt: string,
  messages: ChatMessage[]
): ChatMessage[] {
  return [{ role: "system", content: prompt }, ...messages];
}
