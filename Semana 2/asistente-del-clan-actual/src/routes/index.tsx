import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useRef, useState } from "react";
import {
  ArrowUp,
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  Check,
  ChevronRight,
  CircleHelp,
  FileText,
  GraduationCap,
  HeartHandshake,
  LockKeyhole,
  MessageSquare,
  Plus,
  RotateCcw,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  TriangleAlert,
  Users,
  LoaderCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Responsible } from "@/components/clan/responsible";
import { Matrix } from "@/components/clan/matrix";
import { knowledge, protegerDatos } from "@/lib/clan";
import { askChat, getChatStatus } from "@/lib/chat.functions";
import { FREE_MODELS, LIMITS, RESTRICTIONS, allowedFreeModel, type ChatKind, type Availability, type Usage } from "@/lib/chat-policy";
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Asistente del Clan | IA gratuita para coders" },
      {
        name: "description",
        content:
          "Chat educativo con modelos gratuitos de OpenRouter, protección de datos, límites de uso y evaluación de IA responsable.",
      },
      { property: "og:title", content: "Asistente del Clan | IA gratuita para coders" },
      {
        property: "og:description",
        content:
          "Aprendizaje de desarrollo web con IA gratuita, controles de privacidad y matriz de evaluación de modelos.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});
type Message = {
  id: number;
  role: "user" | "assistant";
  text: string;
  protectedCount?: number;
  kind?: ChatKind;
  model?: string;
  httpStatus?: number | null;
  source?: (typeof knowledge)[number];
};
const tabs = [
  { name: "Chat del asistente", icon: MessageSquare },
  { name: "IA responsable", icon: ShieldCheck },
  { name: "Selección de modelos", icon: SlidersHorizontal },
];
const suggestions = [
  { text: "¿Cuándo es la sesión de IA?", icon: CalendarDays, label: "HORARIOS" },
  { text: "¿Cuándo se entrega el proyecto?", icon: FileText, label: "ENTREGAS" },
  { text: "¿Cuál es mi nota del módulo?", icon: GraduationCap, label: "MI PROGRESO" },
  { text: "Tengo un dolor de cabeza fuerte", icon: HeartHandshake, label: "BIENESTAR" },
];
function Index() {
  const [tab, setTab] = useState(0);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [thinking, setThinking] = useState(false);
  const [coach, setCoach] = useState(false);
  const [requested, setRequested] = useState(false);
  const [source, setSource] = useState<(typeof knowledge)[number] | null>(null);
  const [model, setModel] = useState<string>(FREE_MODELS[0]);
  const [catalog, setCatalog] = useState<Availability[]>([]);
  const [usage, setUsage] = useState<Usage>({ session: 0, minute: 0, retryAfter: 0 });
  const [ready, setReady] = useState(false);
  const [connectionError, setConnectionError] = useState("");
  const ask = useServerFn(askChat);
  const status = useServerFn(getChatStatus);
  const list = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const busy = useRef(false);
  async function refreshStatus() {
    try {
      const result = await status();
      setCatalog(result.models);
      if (result.usage) setUsage(result.usage);
      setReady(Boolean(result.usage) && result.configured && !result.error);
      setConnectionError(result.error ?? (!result.configured ? "Configura OPENROUTER_API_KEY en los secretos del servidor." : ""));
    } catch {
      setReady(false);
      setConnectionError("No se pudo conectar al chat. Reintenta la conexión.");
    }
  }
  useEffect(() => { void refreshStatus(); }, []);
  useEffect(() => {
    if (list.current) list.current.scrollTop = list.current.scrollHeight;
  }, [messages, thinking, tab]);
  const openCoach = () => {
    setRequested(false);
    setCoach(true);
  };
  async function send(raw: string) {
    if (!raw.trim() || busy.current) return;
    const selected = catalog.find((entry) => entry.id === model);
    if (!ready || raw.length > LIMITS.question || !selected?.available || !allowedFreeModel(model, selected.inputCost, selected.outputCost)) {
      setConnectionError("Verifica la conexión, selecciona un modelo gratuito disponible y escribe hasta 2.000 caracteres.");
      return;
    }
    const safe = protegerDatos(raw.trim());
    busy.current = true;
    setMessages((prev) => [
      ...prev,
      { id: Date.now(), role: "user", text: safe.text, protectedCount: safe.count },
    ]);
    setInput("");
    setThinking(true);
    setConnectionError("");
    try {
      const result = await ask({ data: { question: safe.text, model, history: messages.filter((message) => message.role === "user" || message.kind === "answer").slice(-9).map((message) => ({ role: message.role, content: message.text })) } });
      setMessages((prev) => [...prev, { id: Date.now(), role: "assistant", text: result.text, kind: result.kind, ...(result.model ? { model: result.model } : {}), ...(result.httpStatus !== undefined ? { httpStatus: result.httpStatus } : {}) }]);
      if (result.usage) setUsage(result.usage);
      if (result.kind === "unavailable") setCatalog((previous) => previous.map((entry) => entry.id === model ? { ...entry, available: false } : entry));
      if (result.kind === "error") await refreshStatus();
    } catch {
      setMessages((prev) => [...prev, { id: Date.now(), role: "assistant", kind: "error", text: "La conexión se interrumpió. No se generó una respuesta simulada. Reintenta cuando se recupere." }]);
      await refreshStatus();
    } finally {
      setThinking(false);
      busy.current = false;
    }
  }
  function resetChat() {
    if (busy.current) return;
    setMessages([]);
    setInput("");
  }
  return (
    <div className="min-h-screen">
      <header className="app-header">
        <div className="header-inner">
          <div className="brand">
            <div className="brand-mark">
              <Sparkles size={21} />
            </div>
            <div>
              <div className="text-[15px] font-semibold">Asistente del Clan</div>
              <div className="brand-subtitle mt-0.5 text-[10px] text-muted-foreground">
                &lt; aprendizaje / IA responsable &gt;
              </div>
            </div>
          </div>
          <nav className="tab-nav" aria-label="Módulos">
            {tabs.map((item, i) => (
              <Button
                key={item.name}
                variant="ghost"
                className="nav-button"
                data-active={tab === i}
                aria-current={tab === i ? "page" : undefined}
                onClick={() => setTab(i)}
              >
                <item.icon />
                {item.name}
              </Button>
            ))}
          </nav>
          <div className="header-status flex items-center gap-2 text-[11px] text-muted-foreground">
            <span className="status-dot" /> OpenRouter · :free
          </div>
        </div>
      </header>
      <div className="warning-banner">
        <TriangleAlert size={14} className="shrink-0" />
        <p>
          Respuestas generadas con IA: pueden contener errores. Verifica los datos importantes. No
          compartas datos sensibles.
        </p>
      </div>
      <main className="workspace">
        {tab === 0 ? (
          <>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h1 className="page-title">Asistente del Clan<span className="text-primary">_</span></h1>
                <p className="page-subtitle">
                  Encuentra respuestas, explora recursos y sigue aprendiendo con tu clan.
                </p>
              </div>
              <Button variant="outline" size="sm" onClick={resetChat} disabled={thinking}>
                <Plus /> Nueva conversación
              </Button>
            </div>
            <div className="model-toolbar">
              <div className="min-w-0 flex-1">
                <label htmlFor="chat-model" className="mb-2 block text-xs text-muted-foreground">Modelo · Solo gratuitos</label>
                <select id="chat-model" className="model-select" value={model} disabled={thinking} onChange={(event) => setModel(event.target.value)}>
                  {FREE_MODELS.map((id) => <option key={id} value={id}>{id}{catalog.find((entry) => entry.id === id)?.available ? " · USD 0" : " · No disponible / sin verificar"}</option>)}
                </select>
              </div>
              <div className="usage-meter" aria-live="polite"><span>SESIÓN <strong>{usage.session} / 20</strong></span><span>RITMO <strong>{usage.minute} / 5 min</strong></span><span className="text-primary">USD 0 · sin fallback</span></div>
              <Button variant="outline" size="icon" aria-label="Actualizar conexión y uso" title="Actualizar conexión y uso" disabled={thinking} onClick={() => void refreshStatus()}><RotateCcw /></Button>
            </div>
            {connectionError && <p className="connection-alert" role="alert">{connectionError}</p>}
            <div className="chat-grid">
              <section className="chat-main" aria-label="Conversación">
                <div className="chat-topline">
                  <span className="flex items-center gap-2">
                    <span className="status-dot" /> Asistente del Clan{" "}
                    <span className="rounded bg-secondary px-1.5 py-0.5 text-[9px] text-muted-foreground">
                      {ready ? "LIVE / :free" : "CONECTANDO"}
                    </span>
                  </span>
                  <span className="flex items-center gap-1.5 text-muted-foreground">
                    <LockKeyhole size={12} /> Datos anonimizados
                  </span>
                </div>
                {messages.length === 0 ? (
                  <div className="empty-chat">
                    <div className="assistant-art">
                      <svg
                        width="43"
                        height="43"
                        viewBox="0 0 48 48"
                        fill="none"
                        aria-label="Asistente virtual"
                        role="img"
                      >
                        <path
                          d="M24 8v6M20 7h8"
                          stroke="currentColor"
                          strokeWidth="2.5"
                          strokeLinecap="round"
                        />
                        <rect
                          x="9"
                          y="14"
                          width="30"
                          height="25"
                          rx="8"
                          stroke="currentColor"
                          strokeWidth="2.5"
                        />
                        <path
                          d="M5 23v8m38-8v8M19 32h10"
                          stroke="currentColor"
                          strokeWidth="2.5"
                          strokeLinecap="round"
                        />
                        <circle cx="18" cy="24" r="2" fill="currentColor" />
                        <circle cx="30" cy="24" r="2" fill="currentColor" />
                      </svg>
                    </div>
                    <h2 className="text-[25px] font-semibold">
                      Hola, coder <span className="text-xl">👋</span>
                    </h2>
                    <p className="mt-3 max-w-sm text-[13px] leading-6 text-muted-foreground">
                      Soy el asistente de tu clan. Estoy aquí para ayudarte
                      <br className="hidden sm:block" /> con tus sesiones, proyectos y recursos.
                    </p>
                    <p className="mt-2 text-[10px] text-muted-foreground">
                      Respuestas generadas por IA; pueden contener errores.
                    </p>
                    <div className="suggestions">
                      {suggestions.map((s) => (
                        <Button
                          key={s.text}
                          className="suggestion"
                          variant="outline"
                          onClick={() => send(s.text)}
                          disabled={!ready || thinking}
                        >
                          <span className="flex w-full items-center justify-between">
                            <span className="flex items-center gap-2 text-[9px] font-medium text-muted-foreground">
                              <s.icon size={14} className="text-primary" />
                              {s.label}
                            </span>
                            <ArrowUpRight size={12} className="text-muted-foreground" />
                          </span>
                          <span>{s.text}</span>
                        </Button>
                      ))}
                    </div>
                    <p className="mt-5 flex items-center gap-1.5 text-[10px] text-muted-foreground">
                      <BookOpen size={12} /> IA real · Conocimiento general, sin consultar las tarjetas
                    </p>
                  </div>
                ) : (
                  <div className="chat-messages" ref={list} aria-live="polite">
                    {messages.map((message) => (
                      <div key={message.id}>
                        {message.role === "user" ? (
                          <>
                            <div className="user-message ml-auto text-[13px] leading-6">
                              {message.text}
                            </div>
                            {Boolean(message.protectedCount) && (
                              <div className="safety-alert">
                                <ShieldCheck size={13} />
                                {message.protectedCount}{" "}
                                {message.protectedCount === 1
                                  ? "dato protegido"
                                  : "datos protegidos"}{" "}
                                antes de procesar tu mensaje.
                              </div>
                            )}
                          </>
                        ) : (
                          <div className="message">
                            <div className="message-icon">
                              {message.kind === "blocked" ? (
                                <ShieldCheck size={16} />
                              ) : (
                                <Sparkles size={16} />
                              )}
                            </div>
                            <div className="message-content">
                              <div className="mb-1 text-[11px] font-semibold">
                                Asistente del Clan
                              </div>
                              <p>{message.text}</p>
                              <div className="source-line">
                                <span className="font-mono text-primary">{({ answer: "RESPUESTA / IA", unknown: "SIN INFORMACIÓN SUFICIENTE", blocked: "CONSULTA SENSIBLE", error: "ERROR", limit: "LÍMITE ALCANZADO", unavailable: "MODELO NO DISPONIBLE" } as const)[message.kind ?? "answer"]}</span>
                                {message.model && <><span className="model-id">{message.model}</span><span>{["error", "unavailable"].includes(message.kind ?? "") ? "Modelo solicitado · No se generó respuesta válida" : "Generada por IA · Verifica con fuentes oficiales"}</span></>}
                              </div>
                              {message.source && (
                                <div className="source-line">
                                  <Button
                                    variant="link"
                                    className="h-auto whitespace-normal p-0 text-[11px]"
                                    onClick={() => setSource(message.source ?? null)}
                                  >
                                    <FileText size={12} /> Fuente: {message.source.title}
                                    <ArrowUpRight size={11} />
                                  </Button>
                                  <span className="flex items-center gap-1">
                                    <Check size={11} /> 1 fuente respalda esta respuesta
                                  </span>
                                </div>
                              )}
                              {message.kind === "blocked" && (
                                <div className="mt-3">
                                  <span className="mb-2 block text-[11px] text-warning">
                                    Respuesta automática bloqueada · Alto impacto
                                  </span>
                                  <Button variant="outline" size="sm" onClick={openCoach}>
                                    <HeartHandshake /> Hablar con un coach
                                  </Button>
                                </div>
                              )}
                              {["unknown", "error", "unavailable", "limit"].includes(message.kind ?? "") && (
                                <div className="mt-3 flex flex-wrap gap-2">
                                  <Button variant="outline" size="sm" disabled={thinking} onClick={() => { document.getElementById("chat-model")?.focus(); document.getElementById("chat-model")?.scrollIntoView({ block: "center" }); }}>
                                    <SlidersHorizontal /> Revisar modelo gratuito
                                  </Button>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => {
                                      setInput(messages.slice(0, messages.indexOf(message)).reverse().find((entry) => entry.role === "user")?.text ?? "");
                                      inputRef.current?.focus();
                                    }}
                                  >
                                    <RotateCcw /> Reintentar / Reformular
                                  </Button>
                                  <Button variant="outline" size="sm" onClick={openCoach}>
                                    <Users /> Hablar con un coach
                                  </Button>
                                </div>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                    {thinking && (
                      <div className="message thinking">
                        <div className="message-icon">
                          <LoaderCircle size={15} />
                        </div>
                        <span className="text-muted-foreground">Pensando...</span>
                      </div>
                    )}
                  </div>
                )}
                <form
                  className="composer"
                  onSubmit={(e) => {
                    e.preventDefault();
                    send(input);
                  }}
                >
                  <textarea
                    ref={inputRef}
                    aria-label="Escribe tu pregunta"
                    placeholder="¿Qué te gustaría saber hoy?"
                    value={input}
                    maxLength={LIMITS.question}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                        e.preventDefault();
                        send(input);
                      }
                    }}
                  />
                  <div className="composer-bottom">
                    <small className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
                      <ShieldCheck size={12} className="shrink-0 text-primary" /> Tus datos
                      se anonimizan antes de enviarlos a OpenRouter
                    </small>
                    <Button
                      type="submit"
                      size="icon"
                      aria-label="Enviar pregunta"
                      disabled={!input.trim() || thinking || !ready || !catalog.find((entry) => entry.id === model)?.available}
                    >
                      <ArrowUp />
                    </Button>
                  </div>
                </form>
                <div className="mt-2 flex flex-wrap justify-between gap-2 font-mono text-[10px] text-muted-foreground"><span>{input.length} / 2.000 chars</span><span>historial ≤ 10 · respuesta ≤ 8.000</span></div>
                <p className="mt-3 text-center text-[10px] text-muted-foreground">
                  Un asistente para acompañarte, no para decidir por ti.
                </p>
              </section>
              <aside className="context-sidebar">
                <article className="context-card">
                  <h2 className="context-heading">
                    <BookOpen size={16} className="text-primary" /> Conocimiento del clan{" "}
                    <span className="ml-auto rounded bg-secondary px-1.5 py-0.5 text-[10px] font-normal text-muted-foreground">
                      Referencia visual · no consultable
                    </span>
                  </h2>
                  {knowledge.slice(0, 3).map((doc) => (
                    <Button
                      key={doc.id}
                      variant="ghost"
                      className="document-row h-auto w-full justify-start rounded-none px-0 text-left"
                      onClick={() => setSource(doc)}
                    >
                      <span className="document-icon">
                        <FileText size={15} />
                      </span>
                      <span className="flex-1 whitespace-normal">
                        <span className="block text-[11px] font-medium">{doc.title}</span>
                        <span className="mt-0.5 block text-[9px] font-normal text-muted-foreground">
                          Documento decorativo · no consultable
                        </span>
                      </span>
                      <ChevronRight size={12} className="text-muted-foreground" />
                    </Button>
                  ))}
                  <Button
                    variant="link"
                    className="mt-3 h-auto p-0 text-[11px]"
                    onClick={() => setSource(knowledge[3] ?? null)}
                  >
                    Explorar recursos
                    <ArrowUpRight size={12} />
                  </Button>
                </article>
                <article className="context-card bg-accent">
                  <h2 className="context-heading text-primary">
                    <ShieldCheck size={16} /> Aprender con confianza
                  </h2>
                  <div className="space-y-3 text-[11px] text-muted-foreground">
                    {[
                      "Tus datos personales se anonimizan",
                      "Verifica las respuestas con fuentes oficiales",
                      "Las decisiones importantes son humanas",
                    ].map((text) => (
                      <p key={text} className="flex items-start gap-2 leading-5">
                        <Check size={13} className="mt-1 shrink-0 text-primary" />
                        {text}
                      </p>
                    ))}
                  </div>
                  <Button
                    variant="link"
                    className="mt-5 h-auto p-0 text-[11px]"
                    onClick={() => setTab(1)}
                  >
                    Conoce nuestras reglas
                    <ArrowUpRight size={12} />
                  </Button>
                </article>
                <article className="context-card">
                  <h2 className="context-heading">
                    <HeartHandshake size={16} className="text-primary" /> También estamos para ti
                  </h2>
                  <p className="text-xs leading-5 text-muted-foreground">
                    Algunas preguntas necesitan una conversación con una persona.
                  </p>
                  <Button variant="outline" className="mt-4 w-full text-xs" onClick={openCoach}>
                    <Users /> Hablar con un coach
                  </Button>
                  <p className="mt-3 text-center text-[9px] text-muted-foreground">
                    Derivación simulada · Sin envío real
                  </p>
                </article>
                <p className="mt-4 px-1 text-[10px] leading-5 text-muted-foreground">
                  <CircleHelp size={12} className="mr-1 inline" /> Horarios, fechas y documentos
                  ficticios para esta demostración académica.
                </p>
              </aside>
            </div>
          </>
        ) : tab === 1 ? (
          <Responsible />
        ) : (
          <Matrix catalog={catalog} />
        )}
        <footer className="app-footer">
          <span className="flex items-center gap-2">
            <Sparkles size={12} /> Hecho para aprender. Diseñado para cuidar.
          </span>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5">
              <span className="status-dot" /> OpenRouter · IA real · Solo :free
            </span>
          </div>
        </footer>
        <section className="restrictions-band" aria-label="Restricciones aplicadas"><h2 className="mb-3 text-xs font-semibold">POLÍTICA DE USO / SERVIDOR</h2><div className="flex flex-wrap gap-x-5 gap-y-2 font-mono text-[11px] text-muted-foreground">{RESTRICTIONS.map((restriction) => <span key={restriction}>{restriction}</span>)}</div><p className="mt-3 text-[11px] text-muted-foreground">OPENROUTER_API_KEY se configura únicamente en secretos del servidor, nunca en el código del navegador. Nueva conversación borra los mensajes, no el consumo de la sesión.</p></section>
      </main>
      <div className="coach-dock">
        <Button size="sm" onClick={openCoach}>
          <Users /> Hablar con un coach
        </Button>
      </div>
      <Dialog open={coach} onOpenChange={setCoach}>
        <DialogContent>
          <div className="message-icon mb-2">
            <HeartHandshake size={18} />
          </div>
          <DialogTitle>
            {requested ? "Derivación simulada completada" : "Conversemos con un coach"}
          </DialogTitle>
          <DialogDescription>
            {requested
              ? "En una aplicación conectada, un coach recibiría tu solicitud y se pondría en contacto contigo. En esta demostración no se envió ningún mensaje."
              : "Tu bienestar y tus decisiones importantes merecen atención humana. Esta derivación es una simulación: no se enviarán mensajes ni datos personales."}
          </DialogDescription>
          <div className="rounded-md bg-accent p-4 text-xs leading-6 text-primary">
            {requested
              ? "No compartimos tu conversación ni tus datos."
              : "Si se trata de una emergencia médica, busca atención inmediata en los servicios de emergencia de tu localidad; no esperes una respuesta del coach."}
          </div>
          {!requested ? (
            <Button onClick={() => setRequested(true)}>
              <Users /> Simular solicitud al coach
            </Button>
          ) : (
            <Button onClick={() => setCoach(false)}>Entendido</Button>
          )}
        </DialogContent>
      </Dialog>
      <Dialog
        open={source !== null}
        onOpenChange={(open) => {
          if (!open) setSource(null);
        }}
      >
        <DialogContent>
          <FileText size={25} className="text-primary" />
          <DialogTitle>{source?.title}</DialogTitle>
          <DialogDescription>Fuente local · Documento simulado</DialogDescription>
          <p className="text-sm leading-7">{source?.detail}</p>
          <div className="rounded-md bg-warning-background p-3 text-xs leading-5 text-warning">
            Contenido ficticio para fines académicos. Verifica las condiciones oficiales con tu
            coach.
          </div>
          <Button variant="outline" onClick={() => setSource(null)}>
            Cerrar documento
          </Button>
        </DialogContent>
      </Dialog>
    </div>
  );
}
