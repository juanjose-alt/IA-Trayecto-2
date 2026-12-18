# Asistente del Clan — Apoyo académico para el aprendizaje de desarrollo de software

**Asistente del Clan** es un prototipo de asistente académico diseñado para apoyar el aprendizaje de los coders de **RIWI** en temas de desarrollo de software, programación, horarios de sesiones, entregas y recursos del clan.

## Semana 1 — Prototipo inicial (Maquetación)

Esta primera versión presenta la **maqueta HTML semántica** y la estructura navegable de la interfaz, permitiendo visualizar el flujo completo de interacción entre un usuario y un asistente de inteligencia artificial antes de conectar un modelo real o una API externa.

## Objetivos del prototipo

- Presentar una interfaz clara, accesible e intuitiva (con temática oscura orientada al desarrollo web).
- Simular el flujo de una conversación entre el coder y el **Asistente del Clan**.
- Mostrar respuestas acompañadas de su fuente o referencia para permitir la verificación del usuario.
- Reconocer explícitamente cuándo el asistente no dispone de información suficiente o el tema requiere criterio humano.
- Informar de manera transparente sobre las limitaciones de la inteligencia artificial (aviso de posibles errores y anonimización de datos).
- Facilitar el acceso directo a una persona responsable (**"Hablar con un coach"**) en todo momento.

## Funcionalidades demostradas

La maqueta contempla los cuatro estados clave de la experiencia de usuario con IA:

1. **Vacío (Inicial):** Estado de bienvenida (*"Hola, coder"*) con aviso de IA y cuatro botones de preguntas sugeridas rápidas (*Horarios, Entregas, Mi progreso y Bienestar*).
2. **Cargando:** Indicador visual de procesamiento (*"Pensando..."*) mientras se genera la respuesta.
3. **Respuesta:** Contenedor de mensaje con la respuesta del asistente, trazabilidad de fuentes y aviso de verificación.
4. **Error / No sé:** Mensaje honesto cuando ocurre un problema o la consulta excede las capacidades del asistente, ofreciendo la opción de reformular/reintentar o derivar a un coach.

Además, la estructura incorpora:
- Barra superior de configuración del modelo gratuito (`nvidia/nemotron-3.5-lightning:free · USD 0`) y contadores de límites de uso (sesión y ritmo).
- Formulario de consulta con contador de caracteres (`0 / 2.000 chars`) y aviso de anonimización de datos personales.
- Barra lateral informativa con las tarjetas **Conocimiento del clan** *(referencia visual decorativa / no consultable)*, **Aprender con confianza** y **También estamos para ti**.

## Limitaciones

**Asistente del Clan** es una herramienta de apoyo académico. No reemplaza a los coaches, instructores ni profesionales.

- Las respuestas generadas por inteligencia artificial pueden contener errores y deben verificarse siempre con fuentes oficiales.
- No debe utilizarse para tomar decisiones de alto impacto (salud, notas, permanencia, asesoría legal o financiera).
- En la maqueta inicial, los horarios, fechas y documentos listados en el panel lateral son de carácter ficticio/decorativo para demostración académica.

## Validación de usabilidad

El prototipo contempla una prueba de usuario con participantes de otro equipo siguiendo estos pasos:

1. Asignar una tarea concreta (por ejemplo: *"averigua cuándo se entrega el proyecto"*).
2. Observar la interacción sin explicar ni guiar.
3. Registrar dudas, elementos difíciles de encontrar y malentendidos.
4. Aplicar correcciones a la maqueta y documentar los hallazgos con base en las pruebas realmente realizadas.

## Acceso al prototipo

La maqueta HTML semántica inicial se encuentra en:

```text
asistente-del-clan-maqueta.html
```

Puede abrirse directamente en cualquier navegador web para inspeccionar su estructura sin necesidad de servidor ni dependencias externas.

## Tecnologías

- **HTML5** (estructura semántica de la maqueta inicial)
- **CSS3** (estilos en el prototipo navegable / tema oscuro *web dev*)
- **JavaScript** (lógica de interacción y simulación de estados)

## Proyecto

- **Nombre:** Asistente del Clan
- **Lema:** Tu apoyo inteligente para aprender desarrollo de software.
- **Contexto:** RIWI — Actividad de Inteligencia Artificial, Semana 1 (Taller de experiencia de usuario para una aplicación con IA).


Para ver el maquetado inicial, abre o ejecuta index.html (o asistente-del-clan-maqueta.html) directamente en tu navegador, o sírvelo con una extensión/servidor local como Live Server.