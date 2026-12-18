# Matriz de Comparación y Selección de Modelos — Asistente del Clan

Evaluación comparativa de los tres modelos gratuitos (`:free`) de OpenRouter analizados antes de elegir la integración definitiva para **Asistente del Clan** (contexto: aprendizaje de desarrollo de software).

---

## 1. Ficha técnica de los tres modelos evaluados

| Atributo | `nvidia/nemotron-3.5-lightning:free` *(Seleccionado)* | `liquid/lfm-3-1.7b:free` | `meta/muse-ember-1.1:free` |
|---|---|---|---|
| **Desarrollador** | NVIDIA | Liquid AI | Meta |
| **Model ID** | `nvidia/nemotron-3.5-lightning:free` | `liquid/lfm-3-1.7b:free` | `meta/muse-ember-1.1:free` |
| **Costo (Entrada / Salida)** | USD 0 / USD 0 (`:free`) | USD 0 / USD 0 (`:free`) | USD 0 / USD 0 (`:free`) |
| **Intermediario** | OpenRouter API | OpenRouter API | OpenRouter API |
| **Límites aplicados** | 2.000 chars pregunta · 8.000 chars respuesta · 20/sesión · 5/min | 2.000 chars pregunta · 4.000 chars respuesta · 20/sesión · 5/min | 2.000 chars pregunta · 4.000 chars respuesta · 20/sesión · 5/min |
| **Rol en el proyecto** | **Modelo definitivo activo** | Descartado tras evaluación | Descartado tras evaluación |

---

## 2. Matriz de selección ponderada (escala 1 a 5)

### Criterios y pesos (suman 100%)
* **Calidad y precisión técnica (40%):** Capacidad para explicar conceptos de desarrollo de software y programación sin inventar datos.
* **Privacidad y seguridad (30%):** Integración mediante backend con anonimización previa (`[correo]`, `[teléfono]`, `[documento]`) y cumplimiento de políticas `:free` sin retención innecesaria.
* **Costo y límites de uso (20%):** Disponibilidad gratuita (`USD 0`, sin fallback a modelos de pago).
* **Latencia / velocidad de respuesta (10%):** Agilidad para un flujo conversacional académico.

### Puntuaciones y aportes ponderados

| Criterio | Peso | `nvidia/nemotron-3.5-lightning:free` | `meta/muse-ember-1.1:free` | `liquid/lfm-3-1.7b:free` |
|---|---:|---:|---:|---:|
| **Calidad y precisión técnica** | 40% | 4 (1.60) | 4 (1.60) | 3 (1.20) |
| **Privacidad y seguridad** | 30% | 4 (1.20) | 3 (0.90) | 4 (1.20) |
| **Costo y límites de uso** | 20% | 5 (1.00) | 5 (1.00) | 5 (1.00) |
| **Latencia / velocidad** | 10% | 4 (0.40) | 3 (0.30) | 5 (0.50) |
| **Puntaje Ponderado Total** | **100%** | **4.20 / 5.00** | **3.80 / 5.00** | **3.90 / 5.00** |

*(Nota: En cada celda se muestra la puntuación de 1 a 5 y, entre paréntesis, su aporte ponderado: `puntuación × peso`).*

---

## 3. Justificación de la elección final

* **Modelo ganador e integrado:** `nvidia/nemotron-3.5-lightning:free` (**4.20 / 5.00**).
* **Comparativa frente a las alternativas descartadas:**
  * Frente a **`liquid/lfm-3-1.7b:free`** (`3.90 / 5.00`): aunque Liquid es muy ligero y rápido (`5` en latencia), su menor tamaño de parámetros (`1.7B`) ofrece respuestas más limitadas en explicaciones técnicas de desarrollo de software.
  * Frente a **`meta/muse-ember-1.1:free`** (`3.80 / 5.00`): ofrece un nivel comparable en calidad general, pero `nvidia/nemotron-3.5-lightning:free` mostró mejor equilibrio entre velocidad, claridad estructurada para código y seguimiento de las reglas del *system prompt* (ética, no usar la biblioteca ficticia y reconocer incertidumbre).
* **Decisión de arquitectura:** Para reducir el consumo de tokens y simplificar el mantenimiento en el backend, se dejó únicamente `nvidia/nemotron-3.5-lightning:free` en la *whitelist* del servidor y en el selector de la interfaz, prohibiendo cualquier *fallback* automático a modelos de pago.