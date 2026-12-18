# Asistente del Clan — IA Trayecto 2

Proyecto desarrollado para el **Trayecto 2 de Inteligencia Artificial**, enfocado en el diseño, evaluación de modelos y despliegue de un asistente académico para el aprendizaje de desarrollo de software.

## Enlace al proyecto desplegado
* **Chatbot publicado (Lovable):** https://lovable.dev/projects/39b0db47-5f6b-4ca7-a22f-ee658f60165b

## Estructura del Trayecto 2

```text
IA (Trayecto 2)/
├── Semana 1/
│   └── asistente-del-clan-html/
│       └── asistente-del-clan-maqueta.html
├── Semana 2/
│   └── matriz_comparacion_modelos.md
└── README.md
```

### Cómo visualizar la maqueta inicial
Para ver el maquetado HTML previo a Lovable (sin CSS ni JavaScript), abre o ejecuta `asistente-del-clan-maqueta.html` ubicado en `Semana 1/asistente-del-clan-html/` directamente en tu navegador, o sírvelo con Live Server.

---

## Resumen de funciones y decisiones

### 1. Conexión con OpenRouter y selección de modelo
* La aplicación se conecta a **OpenRouter** mediante una función de servidor (backend) que lee `OPENROUTER_API_KEY` exclusivamente desde los secretos del entorno. No se incluyen API keys ni credenciales en el repositorio ni en el código del navegador.
* Tras realizar una matriz de selección ponderada (`Semana 2/matriz_comparacion_modelos.md`), se eligió e integró únicamente **`nvidia/nemotron-3.5-lightning:free`** (costo USD 0, sin *fallback* automático a modelos de pago).

### 2. Uso por varios usuarios y límites de consumo
Para permitir un uso estable entre múltiples estudiantes y cuidar los recursos gratuitos:
* **Sesiones independientes** en el cliente, donde iniciar una nueva conversación limpia los mensajes pero mantiene el conteo de consumo de la sesión.
* **Límites activos en backend e interfaz:**
  * Pregunta: máximo **2.000 caracteres**.
  * Respuesta: máximo **8.000 caracteres**.
  * Historial enviado al modelo: últimos **10 mensajes**.
  * Cuota por usuario/sesión: **20 consultas por sesión**.
  * Límite de ritmo: **5 consultas por minuto**.

### 3. Aviso de uso de IA y transparencia
* Desde el estado inicial (banner superior y nota sutil bajo *"Hola, coder"*) se informa que las respuestas son generadas por IA, pueden contener errores y deben verificarse con fuentes oficiales.
* En cada respuesta del asistente se muestra el identificador del modelo utilizado (`nvidia/nemotron-3.5-lightning:free`).
* Se incluye un botón visible (**"Hablar con un coach"**) para derivación humana en temas sensibles o de alto impacto (salud, temas legales o sanciones académicas).

### 4. Medidas contra datos inventados y protección de privacidad
* **Exclusión de documentación ficticia:** La sección visual *"Conocimiento del clan"* permanece únicamente como referencia decorativa y **no** se inyecta ni se consulta en el *system prompt* ni en el backend, evitando que el modelo presente datos ficticios como hechos.
* **Reconocimiento de incertidumbre:** El *system prompt* instruye al asistente a responder únicamente con conocimiento general en desarrollo de software o a indicar claramente cuando no dispone de información suficiente.
* **Anonimización previa:** Antes de enviar cualquier consulta a OpenRouter, el backend enmascara automáticamente datos personales (correos electrónicos, teléfonos y documentos).