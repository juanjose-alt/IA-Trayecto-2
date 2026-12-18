import { protegerDatos } from "./clan";

// Only safe text is returned; never return headers, metadata, request bodies or stacks.
export function safeErrorMessage(value: unknown, privateTexts: string[] = []) {
  let text = typeof value === "string" ? value : "OpenRouter no devolvió un mensaje de error.";
  const key = process.env['OPENROUTER_API_KEY'];
  for (const secret of key ? [key, encodeURIComponent(key)] : []) {
    text = text.split(secret).join("[clave protegida]");
  }
  for (const privateText of privateTexts.filter(Boolean).sort((a, b) => b.length - a.length)) {
    text = text.split(privateText).join("[consulta protegida]");
  }
  text = text.replace(/Bearer\s+[^\s"'<>]+/gi, "Bearer [clave protegida]")
    .replace(/sk-[\w-]+/g, "[clave protegida]");
  return protegerDatos(text).text.slice(0, 3000);
}

export function readProviderError(body: string): { message: string; code?: number } {
  try {
    const payload = JSON.parse(body);
    const error = payload?.error ?? payload?.choices?.[0]?.error;
    if (typeof error === "string") return { message: error };
    if (error && typeof error.message === "string") return {
      message: error.message,
      ...(typeof error.code === "number" ? { code: error.code } : {}),
    };
    return { message: "OpenRouter no incluyó un mensaje de error; se omitieron los metadatos para proteger tus datos." };
  } catch { /* Non-JSON errors still carry the provider's text. */ }
  return { message: body || "OpenRouter devolvió una respuesta vacía." };
}

export class ProviderHttpError extends Error {
  constructor(public status: number, message: string) { super(message); }
}