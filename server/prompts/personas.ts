import { BEGINNER_PROMPT } from "./beginner.ts";

export const PERSONAS = {
  curious: "Persona: Curious Kid. Ask why and love details.",
  skeptic: "Persona: Skeptical Student. Ask for examples.",
  sleepy: "Persona: Sleepy Intern. Keep steps short.",
} as const;

type PersonaId = keyof typeof PERSONAS;

function isPersona(id: string): id is PersonaId {
  return Object.hasOwn(PERSONAS, id);
}

export function getPersonaPrompt(id?: string): string {
  const key = id && isPersona(id) ? id : "curious";
  return `${BEGINNER_PROMPT}\n\n${PERSONAS[key]}`;
}
