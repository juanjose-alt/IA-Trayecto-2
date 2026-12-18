import { useState } from "react";
import {
  ShieldCheck,
  Eye,
  Scale,
  Hand,
  HeartHandshake,
  LockKeyhole,
  ArrowRight,
} from "lucide-react";
import { protegerDatos } from "@/lib/clan";
const rules = [
  {
    icon: LockKeyhole,
    title: "Privacidad",
    label: "Ley 1581 de 2012",
    text: "Correos, teléfonos y documentos se anonimizan en el navegador y otra vez en el servidor. No guardamos la conversación; solo contadores y tiempos de uso por sesión.",
  },
  {
    icon: Scale,
    title: "Mitigación de sesgos",
    label: "Trato equitativo",
    text: "Los modelos pueden reproducir sesgos. Contrasta sus respuestas y no los uses para inferir capacidades o condiciones personales.",
  },
  {
    icon: Eye,
    title: "Explicabilidad",
    label: "Fuentes visibles",
    text: "Cada respuesta real identifica el modelo utilizado. Los documentos del clan son ejemplos, no fuentes oficiales; verifica los datos importantes.",
  },
  {
    icon: Hand,
    title: "Consentimiento",
    label: "Control de tus datos",
    text: "Al enviar se comparte el texto anonimizado y hasta 10 mensajes con OpenRouter. No incluyas datos sensibles: la anonimización no garantiza eliminar todos los datos. Borrar el chat no elimina datos que el proveedor ya recibió.",
  },
  {
    icon: HeartHandshake,
    title: "Decisiones de alto impacto",
    label: "Siempre una persona",
    text: "Los casos personales de salud, legales, financieros, notas, permanencia o datos de terceros se derivan al coach sin enviarlos al proveedor. Las preguntas educativas generales siguen permitidas.",
  },
];
export function Responsible() {
  const [input, setInput] = useState("Hola, mi correo es juan@riwi.io y mi celular es 3001234567.");
  const result = protegerDatos(input);
  return (
    <section>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="page-title">IA responsable, por diseño</h1>
          <p className="page-subtitle">Reglas claras. Datos protegidos. Personas en el centro.</p>
        </div>
        <span className="inline-flex items-center gap-2 rounded-md bg-accent px-3 py-2 text-xs text-primary">
          <ShieldCheck size={14} /> 5 reglas activas
        </span>
      </div>
      <div className="rule-grid">
        {rules.map((rule) => (
          <article className="rule-card" key={rule.title}>
            <rule.icon size={21} className="mb-5 text-primary" />
            <h2 className="text-sm font-semibold">{rule.title}</h2>
            <p className="mt-1 text-[11px] text-primary">{rule.label}</p>
            <p className="mt-4 text-xs leading-6 text-muted-foreground">{rule.text}</p>
          </article>
        ))}
      </div>
      <section className="privacy-tester">
        <div className="flex items-center gap-2">
          <LockKeyhole size={18} className="text-primary" />
          <h2 className="text-base font-semibold">Probador de anonimización</h2>
          <span className="ml-2 rounded bg-accent px-2 py-1 text-[10px] text-primary">EN VIVO</span>
        </div>
        <div className="tester-grid">
          <div>
            <label htmlFor="privacy-input" className="mb-3 block text-xs text-muted-foreground">
              Texto original
            </label>
            <textarea
              id="privacy-input"
              className="text-field"
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
          </div>
          <div>
            <div className="mb-3 flex items-center justify-between text-xs text-muted-foreground">
              <span className="flex items-center gap-2">
                <ArrowRight size={13} /> Texto protegido
              </span>
              <span className="text-primary">{result.count} datos protegidos</span>
            </div>
            <div
              className="text-field whitespace-pre-wrap break-anywhere bg-accent font-mono text-primary"
              aria-live="polite"
            >
              {result.text || "Sin texto para procesar."}
            </div>
          </div>
        </div>
        <p className="mt-4 flex items-center gap-2 text-[11px] text-muted-foreground">
          <ShieldCheck size={13} /> Procesamiento local · Sin almacenamiento · Sin envío a terceros
        </p>
      </section>
    </section>
  );
}
