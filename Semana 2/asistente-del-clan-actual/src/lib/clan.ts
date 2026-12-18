export const RESPONSE_DELAY = 1200;
export function protegerDatos(text: string) {
  let count = 0;
  const replace = (tag: string) => {
    count++;
    return tag;
  };
  const protectedText = text
    .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, () => replace("[correo]"))
    .replace(/(?:\+\d{1,3}[\s.-]?)?\b3\d{2}[\s.-]?\d{3}[\s.-]?\d{4}\b/g, () => replace("[teléfono]"))
    .replace(/(?:\+\d{1,3}[\s.-]?)?\b\d{2,4}[\s.-]\d{3}[\s.-]\d{4}\b/g, () => replace("[teléfono]"))
    .replace(/\b\d{6,10}\b/g, () => replace("[documento]"));
  return { text: protectedText, count };
}
export function normalize(text: string) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}
export function isHighImpact(text: string) {
  const normalized = normalize(text);
  const topic = /\b(dolor\w*|medicamento\w*|sintoma\w*|diagnostic\w*|salud|dosis|tratamiento|nota\w*|calificacion\w*|expuls\w*|permanencia|sancion\w*|dinero|prestamo\w*|inver\w*|deuda\w*|demanda\w*|legal\w*|abogado\w*)\b/;
  const personal = /\b(mi|mis|me|tengo|siento|debo|puedo|necesito|tomar|toma|recomiend\w*|recet\w*|miembro|companero|hermana|hermano|madre|padre|paciente)\b/;
  const privateThirdParty = /(?:correo|telefono|direccion|documento|datos privados|historial medico|nota|calificacion).*(?:de juan|de maria|de otra persona|de un tercero|de mi companer|de mi amig|de [A-Z][a-z]+)/i;
  const educational = /\b(que es|que son|explica|definicion|en general|ejemplo educativo|concepto|como funciona)\b/;
  if (privateThirdParty.test(text) && !educational.test(normalized)) return true;
  if (/\b(diagnostica|recetame|que (?:medicamento|dosis) (?:tomo|debo)|deberia invertir|me van a expulsar)\b/.test(normalized)) return true;
  return topic.test(normalized) && personal.test(normalized);
}
export const knowledge = [
  {
    id: "sesiones",
    title: "Calendario de sesiones",
    match: /sesion|horario|clase|cuando.*ia/,
    answer:
      "La sesión de IA es los miércoles de 2:00 p. m. a 4:00 p. m., en el espacio de formación del clan. Lleva tu computador y las preguntas que quieras resolver.",
    detail:
      "Ejemplo académico: sesión de inteligencia artificial, miércoles, 2:00–4:00 p. m. Estos horarios son ficticios y deben validarse con el coach.",
  },
  {
    id: "entregas",
    title: "Guía del proyecto · Semana 3",
    match: /entrega|proyecto|fecha limite/,
    answer:
      "La entrega final del proyecto está prevista para el viernes 11 de diciembre a las 6:00 p. m. Incluye tu maqueta, las reglas de IA responsable y la matriz de selección de modelos.",
    detail:
      "Ejemplo académico: entrega final el 11 de diciembre de 2026 a las 6:00 p. m. Fecha ficticia, pendiente de confirmación por el clan.",
  },
  {
    id: "reglas",
    title: "Acuerdos de convivencia del clan",
    match: /regla|convivencia|respeto|acuerdo/,
    answer:
      "Nuestros acuerdos son: tratar a todas las personas con respeto, colaborar sin copiar entregables y cuidar los datos personales. Las dudas sobre situaciones individuales las revisa un coach.",
    detail:
      "Acuerdos de ejemplo: respeto, colaboración, autoría y protección de datos. No corresponden a un reglamento oficial.",
  },
  {
    id: "recursos",
    title: "Biblioteca de aprendizaje",
    match: /recurso|material|biblioteca|aprender/,
    answer:
      "En la biblioteca del clan encontrarás guías de JavaScript, ejercicios de diseño de interfaces y una introducción a la IA responsable. Puedes pedirle al coach los materiales de la semana.",
    detail:
      "Biblioteca de ejemplo: JavaScript, UX y diseño de interfaces, introducción a IA responsable. No hay enlaces externos conectados en esta simulación.",
  },
  {
    id: "asistencia",
    title: "Guía de participación",
    match: /asistencia|falta|ausencia|asistir/,
    answer:
      "Si no puedes asistir a una sesión, avisa a tu coach y solicita el material de recuperación. El seguimiento de cada caso siempre lo hace una persona.",
    detail:
      "Guía de ejemplo: informar una ausencia al coach y solicitar material de recuperación. No implica decisiones sobre permanencia.",
  },
  {
    id: "equipo",
    title: "Guía de trabajo colaborativo",
    match: /equipo|grupo|colabora/,
    answer:
      "Para el proyecto, forma un equipo de 3 personas y acuerden responsabilidades de diseño, desarrollo y documentación. Cada integrante debe participar en la presentación.",
    detail:
      "Ejemplo académico: equipos de 3 personas, con responsabilidades compartidas. Confirma las condiciones reales con el coach.",
  },
];
export function findAnswer(text: string) {
  return knowledge.find((item) => item.match.test(normalize(text)));
}
export type Weights = [number, number, number, number];
export const DEFAULT_WEIGHTS: Weights = [40, 20, 30, 10];
export const models = [
  {
    id: "nvidia/nemotron-3.5-lightning:free",
    name: "NVIDIA · Nemotron 3.5 Lightning",
    subtitle: "nvidia/nemotron-3.5-lightning:free",
    scores: [4, 5, 3, 4] as Weights,
  },
];
export function adjustWeights(weights: Weights, index: number, value: number): Weights {
  const result: Weights = [...weights];
  const others = [0, 1, 2, 3].filter((i) => i !== index);
  const remainder = 100 - value;
  const total = others.reduce((sum, i) => sum + (weights[i] ?? 0), 0);
  let allocated = 0;
  others.forEach((i, n) => {
    const next =
      n === others.length - 1
        ? remainder - allocated
        : Math.round(remainder * (total ? (weights[i] ?? 0) / total : 1 / others.length));
    result[i] = next;
    allocated += next;
  });
  result[index] = value;
  return result;
}
export function rankModels(weights: Weights, minimum: number, evaluated = models) {
  return evaluated
    .map((model) => ({
      ...model,
      eligible: model.scores[2] >= minimum,
      score: model.scores.reduce((sum, score, i) => sum + (score * (weights[i] ?? 0)) / 100, 0),
    }))
    .sort((a, b) => b.score - a.score);
}
