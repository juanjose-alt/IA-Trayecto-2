import { useState } from "react";
import { Trophy, RotateCcw, SlidersHorizontal, ShieldCheck, Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { DEFAULT_WEIGHTS, adjustWeights, rankModels, models, type Weights } from "@/lib/clan";
import { type Availability } from "@/lib/chat-policy";
const criteria = ["Calidad", "Costo", "Privacidad", "Latencia"];
export function Matrix({ catalog }: { catalog: Availability[] }) {
  const [weights, setWeights] = useState(DEFAULT_WEIGHTS);
  const [minimum, setMinimum] = useState(3);
  const [evaluated, setEvaluated] = useState(models);
  const ranking = rankModels(weights, minimum, evaluated);
  const winner = ranking.find((model) => model.eligible);
  return (
    <section>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="page-title">El modelo correcto para tu clan</h1>
          <p className="page-subtitle">
            Compara calidad, costo, privacidad y velocidad con tus prioridades.
          </p>
        </div>
        <span className="rounded-md border bg-card px-3 py-2 text-xs text-muted-foreground">
          1 modelo :free · Puntajes ilustrativos editables
        </span>
      </div>
      <div className="matrix-layout">
        <aside>
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-sm font-semibold">
              <SlidersHorizontal size={16} /> Pesos de evaluación
            </h2>
            <Button
              variant="ghost"
              size="icon"
              title="Restablecer pesos"
              aria-label="Restablecer pesos"
              onClick={() => setWeights([...DEFAULT_WEIGHTS])}
            >
              <RotateCcw />
            </Button>
          </div>
          {criteria.map((criterion, i) => (
            <div className="weight-control" key={criterion}>
              <label>
                <span>{criterion}</span>
                <span className="font-semibold text-primary">{weights[i]}%</span>
              </label>
              <Slider
                aria-label={`Peso de ${criterion}`}
                value={[weights[i] ?? 0]}
                max={100}
                step={1}
                onValueChange={(values) =>
                  setWeights((previous) => adjustWeights(previous, i, values[0] ?? 0))
                }
              />
            </div>
          ))}
          <div className="mt-6 flex justify-between border-t pt-4 text-xs">
            <span className="text-muted-foreground">Peso total</span>
            <span className="font-semibold text-primary">
              100% <Check size={12} className="inline" />
            </span>
          </div>
          <div className="mt-9 border-t pt-6">
            <label
              htmlFor="privacy-min"
              className="mb-3 flex items-center gap-2 text-xs font-semibold"
            >
              <ShieldCheck size={15} /> Privacidad mínima
            </label>
            <select
              id="privacy-min"
              className="w-full rounded-md border bg-card px-3 py-3 text-sm outline-none focus:border-primary"
              value={minimum}
              onChange={(e) => setMinimum(Number(e.target.value))}
            >
              {[1, 2, 3, 4, 5].map((n) => (
                <option key={n} value={n}>
                  Mínimo {n} sobre 5
                </option>
              ))}
            </select>
            <p className="mt-3 text-[11px] leading-5 text-muted-foreground">
              Los modelos que no cumplen este umbral quedan fuera de la elección.
            </p>
          </div>
        </aside>
        <div className="min-w-0">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-semibold">Ranking de modelos</h2>
            <span className="text-[11px] text-muted-foreground">Puntajes sobre 5</span>
          </div>
          <div className="overflow-x-auto rounded-lg border bg-card">
            <table className="model-table">
              <thead>
                <tr>
                  <th>Modelo</th>
                  {criteria.map((c) => (
                    <th key={c}>{c}</th>
                  ))}
                  <th>Total</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                {ranking.map((model) => (
                  <tr
                    key={model.id}
                    className={
                      model.id === winner?.id ? "winner" : !model.eligible ? "excluded" : ""
                    }
                  >
                    <td>
                      <div className="font-semibold">{model.name}</div>
                      <div className="model-id mt-1 text-[10px] text-muted-foreground">{model.subtitle}</div>
                      <div className="mt-2 text-[10px] text-primary">{catalog.find((entry) => entry.id === model.id)?.available ? "USD 0 entrada / salida · Verificado" : "Disponibilidad / costo sin verificar"}</div>
                    </td>
                    {model.scores.map((score, i) => (
                      <td key={i}><input type="number" min={1} max={5} step={1} aria-label={`${model.name} · ${criteria[i]}`} className="score-input" value={score} onChange={(event) => { const value = Number(event.target.value); if (!Number.isInteger(value) || value < 1 || value > 5) return; setEvaluated((previous) => previous.map((entry) => { if (entry.id !== model.id) return entry; const scores: Weights = [...entry.scores]; scores[i] = value; return { ...entry, scores }; })); }} /></td>
                    ))}
                    <td className="text-base font-semibold">{model.score.toFixed(2)}</td>
                    <td>
                      {model.id === winner?.id ? (
                        <span className="inline-flex items-center gap-1 text-primary">
                          <Trophy size={13} /> Elegido
                        </span>
                      ) : model.eligible ? (
                        <span>Elegible</span>
                      ) : (
                        <span className="inline-flex items-center gap-1">
                          <X size={12} /> Excluido
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {winner && (
            <div className="winner-summary" aria-live="polite">
              <h3 className="flex items-center gap-2 text-sm font-semibold text-primary">
                <Trophy size={17} /> {winner.name}
              </h3>
              <p className="mt-3 text-xs leading-6">
                Obtiene <strong>{winner.score.toFixed(2)} / 5</strong> con los pesos actuales y
                cumple la privacidad mínima de <strong>{minimum} / 5</strong> con un puntaje de{" "}
                <strong>{winner.scores[2]} / 5</strong>. Es el modelo elegible con mayor puntuación
                ponderada
                {ranking.filter((m) => !m.eligible).length
                  ? `; ${ranking.filter((m) => !m.eligible).length} modelos quedan excluidos por privacidad.`
                  : "."}
              </p>
              <p className="mt-4 border-t border-primary/15 pt-3 font-mono text-[11px] text-primary">
                {winner.scores
                  .map((score, i) => `${score} × ${((weights[i] ?? 0) / 100).toFixed(2)}`)
                  .join(" + ")}{" "}
                = {winner.score.toFixed(2)}
              </p>
            </div>
          )}
          {!winner && <p className="winner-summary" role="status">Ningún modelo cumple la privacidad mínima elegida. Ajusta tus puntuaciones o el umbral; no hay una recomendación válida.</p>}
          <p className="mt-4 text-[11px] leading-5 text-muted-foreground">
            Costo: mayor puntaje significa menor costo. Latencia: mayor puntaje significa una
            respuesta más rápida. Valores ilustrativos, no mediciones de proveedores. La recomendación ponderada no garantiza disponibilidad; el chat vuelve a verificar el costo cero antes de cada envío.
          </p>
        </div>
      </div>
    </section>
  );
}
