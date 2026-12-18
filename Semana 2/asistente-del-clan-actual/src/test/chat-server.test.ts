import { beforeEach, describe, expect, it, vi } from "vitest";
import { FREE_MODELS } from "@/lib/chat-policy";

const server = vi.hoisted(() => ({ sessionUsage: vi.fn(), modelCatalog: vi.fn() }));
vi.mock("@/lib/chat.server", () => server);
vi.mock("@tanstack/react-start", () => ({
  createServerFn: () => {
    const chain = {
      inputValidator: (_validator: unknown) => chain,
      handler: (handler: (input: { data: unknown }) => unknown) => (args: { data: unknown }) => handler(args),
    };
    return chain;
  },
}));
import { askChat } from "@/lib/chat.functions";

describe("Servidor de OpenRouter", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubEnv("OPENROUTER_API_KEY", "test-only-not-a-credential");
    server.sessionUsage.mockResolvedValue({ session: 1, minute: 1, retryAfter: 0, allowed: true });
    server.modelCatalog.mockResolvedValue(FREE_MODELS.map((id) => ({ id, available: true, inputCost: 0, outputCost: 0 })));
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify({ model: FREE_MODELS[0], choices: [{ message: { content: "Una variable almacena un valor." } }], usage: { cost: 0 } }))));
  });
  const ask = (question = "Explica JavaScript", model: string = FREE_MODELS[0]) => askChat({ data: { question, model, history: [] } });
  it("rechaza una pregunta de 2.001 caracteres sin llamar al proveedor", async () => {
    expect((await ask("a".repeat(2001))).kind).toBe("error");
    expect(fetch).not.toHaveBeenCalled();
  });
  it("rechaza modelos fuera de lista sin llamar al proveedor", async () => {
    for (const model of ["paid/model", "liquid/lfm-3-1.7b:free", "meta/muse-ember-1.1:free"]) {
      expect((await ask("Explica CSS", model)).kind).toBe("error");
    }
    expect(fetch).not.toHaveBeenCalled();
  });
  it("deriva salud personal sin llamar al proveedor ni consumir cuota", async () => {
    expect((await ask("Tengo dolor, ¿qué medicamento tomo?")).kind).toBe("blocked");
    expect(fetch).not.toHaveBeenCalled();
    expect(server.sessionUsage).toHaveBeenCalledTimes(1);
  });
  it("bloquea 20 consultas por sesión antes de llamar a OpenRouter", async () => {
    server.sessionUsage.mockResolvedValue({ session: 20, minute: 0, retryAfter: 0, allowed: false });
    expect((await ask()).kind).toBe("limit");
    expect(fetch).not.toHaveBeenCalled();
  });
  it("bloquea 5 consultas por minuto antes de llamar a OpenRouter", async () => {
    server.sessionUsage.mockResolvedValue({ session: 5, minute: 5, retryAfter: 20, allowed: false });
    expect((await ask()).kind).toBe("limit");
    expect(fetch).not.toHaveBeenCalled();
  });
  it("rechaza costo no cero del catálogo", async () => {
    server.modelCatalog.mockResolvedValue([{ id: FREE_MODELS[0], available: true, inputCost: 1, outputCost: 0 }]);
    expect((await ask()).kind).toBe("unavailable");
    expect(fetch).not.toHaveBeenCalled();
  });
  it("anonimiza antes de enviar y no permite fallback de pago", async () => {
    expect((await ask("Mi correo es prueba@example.com; explica CSS")).kind).toBe("answer");
    const calls = vi.mocked(fetch).mock.calls;
    const options = calls[0]?.[1];
    const body = JSON.parse(String(options?.body)) as { max_tokens: number; provider: { allow_fallbacks: boolean; max_price: { prompt: number; completion: number } }; messages: { content: string }[] };
    expect(body.messages.at(-1)?.content).toBe("Mi correo es [correo]; explica CSS");
    expect(body.provider).toEqual({ allow_fallbacks: false, max_price: { prompt: 0, completion: 0 } });
    expect(body.max_tokens).toBe(1800);
    expect(body.messages[0]?.content).toContain("conocimiento general");
    expect(body.messages[0]?.content).not.toContain("Calendario de sesiones");
    expect(body.messages[0]?.content).not.toContain("miércoles, 2:00");
  });
  it("recorta respuestas a 8.000 caracteres", async () => {
    vi.mocked(fetch).mockResolvedValue(new Response(JSON.stringify({ model: FREE_MODELS[0], choices: [{ message: { content: "a".repeat(9000) } }] })));
    expect((await ask()).text).toHaveLength(8000);
  });
  it("modelo no disponible no genera respuesta simulada ni reintenta", async () => {
    vi.mocked(fetch).mockResolvedValue(new Response("unavailable", { status: 503 }));
    expect((await ask()).kind).toBe("unavailable");
    expect(fetch).toHaveBeenCalledTimes(1);
  });
  it("rechaza respuestas de otro modelo", async () => {
    vi.mocked(fetch).mockResolvedValue(new Response(JSON.stringify({ model: "paid/model", choices: [{ message: { content: "Respuesta no válida" } }] })));
    expect((await ask()).kind).toBe("error");
  });
  it("expone falta de información como estado propio", async () => {
    vi.mocked(fetch).mockResolvedValue(new Response(JSON.stringify({ model: FREE_MODELS[0], choices: [{ message: { content: "No tengo información suficiente" } }] })));
    expect((await ask()).kind).toBe("unknown");
  });
  it("conserva HTTP y mensaje exacto seguro del proveedor", async () => {
    vi.mocked(fetch).mockResolvedValue(new Response(JSON.stringify({ error: { code: 429, message: "Rate limit exceeded" } }), { status: 429 }));
    const result = await ask();
    expect(result.httpStatus).toBe(429);
    expect(result.text).toContain("Rate limit exceeded");
    expect(result.text).toContain(FREE_MODELS[0]);
  });
  it("conserva errores de generación dentro de HTTP 200", async () => {
    vi.mocked(fetch).mockResolvedValue(new Response(JSON.stringify({ choices: [{ error: { code: 503, message: "Provider is unavailable" } }] })));
    const result = await ask();
    expect(result.httpStatus).toBe(200);
    expect(result.providerCode).toBe(503);
    expect(result.kind).toBe("unavailable");
    expect(result.text).toContain("Provider is unavailable");
  });
  it("conserva errores de texto no JSON", async () => {
    vi.mocked(fetch).mockResolvedValue(new Response("Upstream gateway unavailable", { status: 502 }));
    const result = await ask();
    expect(result.httpStatus).toBe(502);
    expect(result.text).toContain("Upstream gateway unavailable");
  });
  it("no inventa un HTTP cuando falla la conexión", async () => {
    vi.mocked(fetch).mockRejectedValue(new TypeError("fetch failed"));
    const result = await ask();
    expect(result.httpStatus).toBeNull();
    expect(result.text).toContain("Sin respuesta HTTP");
    expect(result.text).toContain("TypeError: fetch failed");
  });
  it("protege claves, datos personales y consultas reflejadas en errores", async () => {
    const question = "Contenido privado innecesario";
    vi.mocked(fetch).mockResolvedValue(new Response(JSON.stringify({ error: { message: `Error ${process.env['OPENROUTER_API_KEY']} prueba@example.com 3001234567 ${question}` } }), { status: 400 }));
    const result = await ask(question);
    expect(result.text).toContain("[clave protegida]");
    expect(result.text).toContain("[correo]");
    expect(result.text).toContain("[teléfono]");
    expect(result.text).toContain("[consulta protegida]");
  });
  it("reserva consumo en la misma sesión inicializada durante la petición", async () => {
    server.sessionUsage.mockResolvedValue({ sessionId: "test-session", session: 1, minute: 1, retryAfter: 0, allowed: true });
    const result = await ask();
    expect(server.sessionUsage).toHaveBeenCalledWith(true, "test-session");
    expect(result.usage).not.toHaveProperty("sessionId");
  });
  it("envía el modelo elegido y máximo diez mensajes relevantes", async () => {
    const model = FREE_MODELS[0];
    vi.mocked(fetch).mockResolvedValue(new Response(JSON.stringify({ model, choices: [{ message: { content: "Respuesta" } }] })));
    await askChat({ data: { model, question: "Explica CSS", history: Array.from({ length: 20 }, (_, i) => ({ role: "user", content: `Pregunta ${i}` })) } });
    const options = vi.mocked(fetch).mock.calls[0]?.[1];
    const body = JSON.parse(String(options?.body));
    expect(body.model).toBe(model);
    expect(body.messages).toHaveLength(11); // System + ten relevant turns.
    expect(body.messages.at(-1)).toEqual({ role: "user", content: "Explica CSS" });
  });
});