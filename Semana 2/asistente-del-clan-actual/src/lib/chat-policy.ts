import { z } from "zod";
import { isHighImpact, protegerDatos } from "./clan";

export const FREE_MODELS = ["nvidia/nemotron-3.5-lightning:free"] as const;
export const LIMITS = { question: 2000, response: 8000, history: 10, session: 20, minute: 5, tokens: 1800 };
export type ChatTurn = { role: "user" | "assistant"; content: string };
export type Availability = { id: string; available: boolean; inputCost: number | null; outputCost: number | null };
export type Usage = { session: number; minute: number; retryAfter: number; expired?: boolean; allowed?: boolean };
export type ChatKind = "answer" | "unknown" | "blocked" | "error" | "limit" | "unavailable";
export type ChatResult = { kind: ChatKind; text: string; model?: string; usage?: Usage; httpStatus?: number | null; providerCode?: number };
export const chatInput = z.object({
  question: z.string().trim().min(1).max(LIMITS.question),
  model: z.enum(FREE_MODELS),
  history: z.array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().max(LIMITS.response) })).max(100),
});
export function allowedFreeModel(id: string, input: unknown, output: unknown) {
  const zero = (value: unknown) => (typeof value === "string" && value.trim() !== "" || typeof value === "number") && Number(value) === 0;
  return FREE_MODELS.some((model) => model === id) && id.endsWith(":free") && zero(input) && zero(output);
}
export function relevantHistory(history: ChatTurn[], question: string): ChatTurn[] {
  return [
    ...history.filter((turn) => turn.content.trim() && !isHighImpact(turn.content)).slice(-(LIMITS.history - 1)).map((turn) => ({
      role: turn.role, content: protegerDatos(turn.content).text.slice(0, LIMITS.response),
    })),
    { role: "user", content: protegerDatos(question).text },
  ];
}
export function limitReason(usage: Usage) {
  if (usage.session >= LIMITS.session) return "Límite alcanzado: 20 consultas por sesión. Nueva conversación no reinicia el contador.";
  if (usage.minute >= LIMITS.minute) return `Límite de ritmo: 5 consultas por minuto. Espera ${usage.retryAfter || 60} segundos.`;
  return null;
}
export const RESTRICTIONS = [
  "2.000 caracteres / pregunta", "8.000 caracteres / respuesta", "10 mensajes de historial",
  "20 consultas / sesión", "5 consultas / minuto", "Solo :free · USD 0", "Sin fallback de pago",
];