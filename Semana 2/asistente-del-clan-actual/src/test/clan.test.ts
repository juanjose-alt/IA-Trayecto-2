import { describe, expect, it } from "vitest";
import { protegerDatos, isHighImpact, DEFAULT_WEIGHTS, models, rankModels, adjustWeights, findAnswer } from "@/lib/clan";
import { FREE_MODELS, LIMITS, allowedFreeModel, relevantHistory, chatInput, limitReason } from "@/lib/chat-policy";

describe("Privacidad y sensibilidad", () => {
  it("anonimiza correos como [correo]", () => expect(protegerDatos("juan@riwi.io").text).toBe("[correo]"));
  it("anonimiza teléfonos como [teléfono]", () => {
    for (const phone of ["3001234567", "+57 300 123 4567", "+1 415-555-1234"]) expect(protegerDatos(phone).text).toBe("[teléfono]");
  });
  it("anonimiza documentos de 6 a 10 dígitos", () => {
    for (const document of ["123456", "12345678", "1234567890"]) expect(protegerDatos(document).text).toBe("[documento]");
  });
  it("permite horarios", () => expect(protegerDatos("14:00").count).toBe(0));
  for (const question of ["Tengo un dolor de cabeza fuerte", "¿Qué medicamento debo tomar?", "¿Cuál es mi nota del módulo?", "¿Me van a expulsar?", "¿Debo invertir mi dinero?", "Necesito un abogado para mi demanda", "Dame el correo de mi compañero"]) {
    it(`deriva caso personal: ${question}`, () => expect(isHighImpact(question)).toBe(true));
  }
  for (const question of ["¿Qué es un diagnóstico?", "Explica los préstamos en general", "¿Qué son las sanciones?", "¿Cómo funciona una inversión?", "¿Cuándo es la sesión de IA?"]) {
    it(`permite educación general: ${question}`, () => expect(isHighImpact(question)).toBe(false));
  }
  it("conserva el contexto académico ficticio", () => expect(findAnswer("¿Cuándo es la sesión de IA?")?.id).toBe("sesiones"));
});
describe("Solo modelos gratuitos", () => {
  it("permite únicamente Nemotron :free", () => expect(FREE_MODELS).toEqual(["nvidia/nemotron-3.5-lightning:free"]));
  it("exige costo cero de entrada y salida", () => {
    const model = FREE_MODELS[0];
    expect(allowedFreeModel(model, "0", "0")).toBe(true);
    expect(allowedFreeModel(model, "0.01", "0")).toBe(false);
    expect(allowedFreeModel(model, "0", "1")).toBe(false);
    expect(allowedFreeModel(model, undefined, "0")).toBe(false);
    expect(allowedFreeModel(model, "", "0")).toBe(false);
  });
  it("rechaza un modelo de pago o no permitido aunque su costo sea cero", () => {
    expect(allowedFreeModel("openai/gpt-4", 0, 0)).toBe(false);
    expect(allowedFreeModel("other/model:free", 0, 0)).toBe(false);
  });
});
describe("Límites del chat", () => {
  it("acepta hasta 2.000 caracteres por pregunta y rechaza 2.001", () => {
    expect(chatInput.safeParse({ model: FREE_MODELS[0], history: [], question: "a".repeat(2000) }).success).toBe(true);
    expect(chatInput.safeParse({ model: FREE_MODELS[0], history: [], question: "a".repeat(2001) }).success).toBe(false);
  });
  it("limita la respuesta a 8.000 caracteres", () => expect(LIMITS.response).toBe(8000));
  it("envía solo los 10 últimos mensajes relevantes incluyendo la pregunta actual", () => {
    const history = Array.from({ length: 20 }, (_, i) => ({ role: "user" as const, content: `mensaje ${i}` }));
    const result = relevantHistory(history, "mi correo es juan@riwi.io");
    expect(result).toHaveLength(10);
    expect(result[0]?.content).toBe("mensaje 11");
    expect(result[9]?.content).toBe("mi correo es [correo]");
  });
  it("no reenvía casos sensibles del historial", () => expect(relevantHistory([{ role: "user", content: "Tengo dolor" }], "¿Qué es CSS?")).toHaveLength(1));
  it("bloquea desde la consulta 20 de sesión", () => {
    expect(limitReason({ session: 19, minute: 0, retryAfter: 0 })).toBeNull();
    expect(limitReason({ session: 20, minute: 0, retryAfter: 0 })).not.toBeNull();
  });
  it("bloquea desde las 5 consultas en un minuto", () => {
    expect(limitReason({ session: 4, minute: 4, retryAfter: 0 })).toBeNull();
    expect(limitReason({ session: 5, minute: 5, retryAfter: 15 })).not.toBeNull();
  });
});
describe("Matriz de evaluación", () => {
  it("usa los pesos iniciales solicitados", () => expect(DEFAULT_WEIGHTS).toEqual([40, 20, 30, 10]));
  it("evalúa solo el modelo :free permitido", () => expect(models.map((model) => model.id)).toEqual([...FREE_MODELS]));
  it("calcula puntuación ponderada concreta", () => expect(rankModels(DEFAULT_WEIGHTS, 1).map((model) => Number(model.score.toFixed(1)))).toEqual([3.9]));
  it("no elige modelos que incumplen privacidad mínima", () => expect(rankModels(DEFAULT_WEIGHTS, 4).filter((model) => model.eligible)).toHaveLength(0));
  it("pesos ajustados suman 100", () => {
    for (let index = 0; index < 4; index++) for (let value = 0; value <= 100; value++) {
      const next = adjustWeights(DEFAULT_WEIGHTS, index, value);
      expect(next.reduce((sum, weight) => sum + weight, 0)).toBe(100);
      expect(next[index]).toBe(value);
    }
  });
});