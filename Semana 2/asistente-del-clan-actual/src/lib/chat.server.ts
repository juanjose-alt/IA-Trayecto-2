import { getCookie, setCookie, getRequest, setResponseHeader } from "@tanstack/react-start/server";
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { FREE_MODELS, allowedFreeModel, type Availability, type Usage } from "./chat-policy";
import { ProviderHttpError, readProviderError, safeErrorMessage } from "./chat-errors.server";

const COOKIE = "clan_chat_session";
export async function sessionUsage(consume = false, requestSession?: string): Promise<Usage & { sessionId: string }> {
  setResponseHeader("Cache-Control", "no-store");
  let session = requestSession ?? getCookie(COOKIE);
  if (!session || !/^[0-9a-f-]{36}$/.test(session)) {
    if (consume) throw new Error("Inicia la sesión del chat antes de enviar.");
    session = crypto.randomUUID();
    const { error } = await supabaseAdmin.from("chat_sessions").insert({ id: session });
    if (error) throw new Error("No se pudo iniciar el contador de uso.");
    setCookie(COOKIE, session, { httpOnly: true, secure: new URL(getRequest().url).protocol === "https:", sameSite: "lax", path: "/" });
  }
  const { data, error } = await supabaseAdmin.rpc("chat_usage", { p_session: session, p_consume: consume });
  if (error || !data || typeof data !== "object" || Array.isArray(data)) throw new Error("No se pudo consultar el uso. No se enviará la pregunta.");
  if (data['expired'] === true) throw new Error("La sesión terminó. Cierra y vuelve a abrir el navegador para comenzar otra sesión.");
  return {
    sessionId: session,
    session: Number(data['session']), minute: Number(data['minute']), retryAfter: Number(data['retryAfter']),
    allowed: data['allowed'] === true,
  };
}
export async function modelCatalog(): Promise<Availability[]> {
  const response = await fetch("https://openrouter.ai/api/v1/models", { signal: AbortSignal.timeout(12000), redirect: "manual" });
  if (!response.ok) throw new ProviderHttpError(response.status, safeErrorMessage(readProviderError(await response.text()).message));
  const payload = await response.json() as { data?: { id: string; pricing?: { prompt?: string; completion?: string } }[] };
  return FREE_MODELS.map((id) => {
    const model = payload.data?.find((item) => item.id === id);
    const available = allowedFreeModel(id, model?.pricing?.prompt, model?.pricing?.completion);
    return { id, available, inputCost: available ? 0 : null, outputCost: available ? 0 : null };
  });
}