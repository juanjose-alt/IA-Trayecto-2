# Asistente del Clan — Apoyo académico para el aprendizaje de desarrollo de software

**Asistente del Clan** es un asistente académico con inteligencia artificial diseñado para apoyar el aprendizaje de los coders de **RIWI** en temas de desarrollo de software, programación y orientación general.

* **Proyecto desplegado en Lovable:** https://clannakamotochatbot.lovable.app 

* **Maqueta HTML inicial (Semana 1):** Para ver el maquetado base sin estilos ni JavaScript, abre o ejecuta `asistente-del-clan-maqueta.html` (o `index.html`) directamente en tu navegador, o sírvelo con Live Server.

## Resumen de funciones y decisiones

### 1. Arquitectura y uso por varios usuarios

Para permitir que varios coders utilicen la aplicación de manera segura, ordenada y sin agotar recursos ni exponer credenciales:

* **Llamadas mediante backend seguro:** La clave `OPENROUTER_API_KEY` se gestiona exclusivamente en los secretos del servidor y nunca se expone en el código del navegador.

* **Control de consumo por sesión y ritmo (Rate Limiting):** Cada sesión cuenta con límites propios independientes (`20 consultas / sesión` y `5 consultas / minuto`). Al iniciar una **"+ Nueva conversación"**, se borran los mensajes en pantalla, pero **no se reinicia el contador de consumo de la sesión**, evitando abusos.

* **Límites de tamaño y contexto:** Máximo **2.000 caracteres** por pregunta, **8.000 caracteres** por respuesta y un historial acotado a los **últimos 10 mensajes** para optimizar el rendimiento y el uso de tokens.

* **Aislamiento y solo modelos gratuitos:** El sistema acepta únicamente el modelo gratuito configurado (`nvidia/nemotron-3.5-lightning:free · USD 0`) y prohíbe cualquier alternativa o *fallback* automático a modelos de pago.

### 2. Aviso de que se está usando IA y transparencia

La interfaz comunica de forma visible y permanente que el usuario interactúa con una inteligencia artificial:

* **Banner superior fijo:** *"⚠️ Respuestas generadas con IA: pueden contener errores. Verifica los datos importantes. No compartas datos sensibles."*

* **Estado inicial ("Hola, coder"):** Incluye el aviso sutil *"Respuestas generadas por IA; pueden contener errores."* junto a la etiqueta `LIVE / :free`.

* **Pie de respuesta:** Cada respuesta identifica el modelo utilizado (`nvidia/nemotron-3.5-lightning:free`) y recuerda verificar la información con fuentes oficiales.

* **Protección de privacidad:** Antes de enviar cualquier consulta a OpenRouter, se anonimizan datos personales en el backend (`[correo]`, `[teléfono]`, `[documento]`) y se informa al usuario en el área de entrada (*"Tus datos se anonimizan antes de enviarlos a OpenRouter"*).

### 3. Medidas para evitar que el asistente presente datos inventados como hechos

Para reducir el riesgo de alucinaciones y desinformación:

* **Exclusión explícita de documentos ficticios en el contexto:** Las tarjetas del panel lateral (**Conocimiento del clan**) se mantienen únicamente como **referencia visual decorativa / no consultable** y no se inyectan en el *system prompt* ni en el backend. Así se evita que la IA cite horarios, fechas o guías de ejemplo como si fueran datos reales.

* **Instrucción de incertidumbre:** El modelo está instruido para responder desde el conocimiento general de desarrollo de software y reconocer cuando no tiene información suficiente, en lugar de inventar datos.

* **Aviso de verificación y fuentes:** Tanto en la interfaz inicial como en la tarjeta **"Aprender con confianza"**, se indica verificar las respuestas con fuentes oficiales.

* **Derivación humana en temas de alto impacto:** Para consultas sensibles (salud, diagnósticos, notas, permanencia o decisiones personales), el asistente deriva al botón **"Hablar con un coach"** en lugar de emitir juicios o recomendaciones riesgosas.

## Política de uso / servidor

| Restricción | Límite aplicado | 
| ----- | ----- | 
| Caracteres por pregunta | `2.000` | 
| Caracteres por respuesta | `8.000` | 
| Historial de conversación | Últimos `10` mensajes | 
| Consultas por sesión | `20` | 
| Consultas por minuto | `5` | 
| Modelo permitido | Solo `nvidia/nemotron-3.5-lightning:free` | 
| Precio de entrada y salida | `USD 0` | 
| Fallback automático de pago | Prohibido | 

## Tecnologías y despliegue

* **Frontend:** React / HTML5 / Tailwind CSS (tema oscuro *web dev*)

* **Backend:** Función de servidor en Lovable Cloud con gestión segura de `OPENROUTER_API_KEY`

* **Proveedor de IA:** [OpenRouter](https://www.google.com/search?q=https%3A%2F%2Fopenrouter.ai%2F) (`POST https://openrouter.ai/api/v1/chat/completions`)

* **Modelo integrado:** `nvidia/nemotron-3.5-lightning:free`

## Proyecto

* **Nombre:** Asistente del Clan

* **Contexto:** RIWI — Proyecto de Inteligencia Artificial (Semanas 1 a 3: UX, IA Responsable e Integración de Modelos).