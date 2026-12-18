import { createServerFn } from "@tanstack/react-start";
import { chatInput, relevantHistory, limitReason, LIMITS, type ChatResult, type Availability, type Usage } from "./chat-policy";
import { isHighImpact, protegerDatos } from "./clan";

export const getChatStatus = createServerFn({ method: "POST" }).handler(async (): Promise<{ models: Availability[]; usage?: Usage; configured: boolean; error?: string }> => {
  const configured = Boolean(process.env['OPENROUTER_API_KEY']);
  try {
    const { sessionUsage, modelCatalog } = await import("./chat.server");
    const { sessionId: _sessionId, ...usage } = await sessionUsage();
    const models = await modelCatalog();
    return { models, usage, configured };
  } catch {
    return { models: [], configured, error: "No se pudo verificar la sesión o los modelos. Reintenta la conexión." };
  }
});

export const askChat = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => input)
  .handler(async ({ data }): Promise<ChatResult> => {
    const parsed = chatInput.safeParse(data);
    if (!parsed.success) return { kind: "error", text: "Pregunta inválida: máximo 2.000 caracteres y solo el modelo :free permitido." };
    const { question, model, history } = parsed.data;
    let lastUsage: Usage | undefined;
    let stage = "sesión del chat";
    let httpStatus: number | null = null;
    const { safeErrorMessage, readProviderError, ProviderHttpError } = await import("./chat-errors.server");
    const privateTexts = [question, ...history.map((turn) => turn.content)];
    const fail = (message: string, status: number | null, code?: number): ChatResult => ({
      kind: status === 404 || status === 503 || code === 404 || code === 503 ? "unavailable" : "error",
      text: `Modelo ${model} falló · ${status === null ? "Sin respuesta HTTP" : `HTTP ${status}`}${code !== undefined && code !== status ? ` · Código OpenRouter ${code}` : ""}\n${safeErrorMessage(message, privateTexts)}\nReintenta con el modelo :free configurado. No se usó ningún modelo de pago ni fallback.`,
      model, httpStatus: status, ...(code !== undefined ? { providerCode: code } : {}), ...(lastUsage ? { usage: lastUsage } : {}),
    });
    try {
      const { sessionUsage, modelCatalog } = await import("./chat.server");
      const { sessionId, ...usage } = await sessionUsage();
      lastUsage = usage;
      if (isHighImpact(question)) return { kind: "blocked", text: "Esta consulta personal o de terceros necesita atención humana. No se envió a OpenRouter. Habla con tu coach; ante una emergencia busca atención inmediata.", usage };
      const reason = limitReason(usage);
      if (reason) return { kind: "limit", text: reason, usage };
      const key = process.env['OPENROUTER_API_KEY'];
      if (!key) return { kind: "error", text: "Falta configurar OPENROUTER_API_KEY en los secretos del servidor. No se ha enviado tu pregunta.", usage };
      stage = "catálogo de OpenRouter";
      const catalog = await modelCatalog();
      const selected = catalog.find((item) => item.id === model);
      if (!selected?.available || selected.inputCost !== 0 || selected.outputCost !== 0) return { kind: "unavailable", model, text: `Modelo ${model} no disponible o costo cero no verificable. Reintenta más tarde; no se usarán alternativas de pago.`, usage };
      stage = "contador de sesión";
      const { sessionId: _consumedSession, ...consumed } = await sessionUsage(true, sessionId);
      lastUsage = consumed;
      if (!consumed.allowed) return { kind: "limit", text: limitReason(consumed) ?? "Límite alcanzado. Espera antes de reintentar.", usage: consumed };
      stage = "petición a OpenRouter";
      const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST", redirect: "manual", signal: AbortSignal.timeout(45000),
        headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          model, max_tokens: LIMITS.tokens,
          provider: { allow_fallbacks: false, max_price: { prompt: 0, completion: 0 } },
          messages: [
            { role: "system", content: `Eres Asistente del Clan, tutor de desarrollo web. Responde en español, breve (máx. 8.000 caracteres), con conocimiento general. Prioriza respuestas completas y concisas; no trunces listas. No consultas las tarjetas de Conocimiento del clan. No des consejo médico ni moral ni decidas asuntos personales de salud, legales, financieros o académicos; deriva al coach. No solicites datos personales. Si faltan datos o no sabes algo, di: "No tengo información suficiente". No inventes fuentes.` },
            ...relevantHistory(history, question),
          ],
        }),
      });
      httpStatus = response.status;
      const responseBody = await response.text();
      if (!response.ok) {
        const error = readProviderError(responseBody);
        return fail(error.message, response.status, error.code);
      }
      stage = "respuesta de OpenRouter";
      let payload: { error?: unknown; model?: string; choices?: { error?: unknown; message?: { content?: string } }[]; usage?: { cost?: number } };
      try { payload = JSON.parse(responseBody); } catch { return fail(`Respuesta no válida de OpenRouter: ${readProviderError(responseBody).message}`, response.status); }
      if (!payload || typeof payload !== "object") return fail("OpenRouter devolvió una respuesta inválida.", response.status);
      if (payload.error || payload.choices?.[0]?.error) {
        const error = readProviderError(responseBody);
        return fail(error.message, response.status, error.code);
      }
      if (!payload.model || ![model, model.replace(/:free$/, "")].includes(payload.model) || (payload.usage?.cost !== undefined && payload.usage.cost !== 0)) return fail("La respuesta no cumple la verificación del modelo gratuito solicitado. No se mostrará como válida.", response.status);
      const text = protegerDatos(payload.choices?.[0]?.message?.content ?? "").text.slice(0, LIMITS.response).trim();
      if (!text) return { kind: "unknown", model, httpStatus: response.status, text: `Modelo ${model} · HTTP ${response.status}: OpenRouter no devolvió contenido de respuesta. No incluyó un mensaje de error. Reformula o reintenta con el modelo :free permitido.`, usage: consumed };
      return { kind: /no (?:tengo|hay) informacion suficiente/i.test(text.normalize("NFD").replace(/[\u0300-\u036f]/g, "")) ? "unknown" : "answer", text, model, usage: consumed };
    } catch (error) {
      if (error instanceof ProviderHttpError) return fail(error.message, error.status);
      const detail = error instanceof Error ? `${error.name}: ${error.message}` : "Fallo inesperado del servidor.";
      return fail(`Fallo en ${stage}: ${detail}`, httpStatus);
    }
  });