"use strict";
// ===== Reglas puras =====
const RESPONSE_DELAY = 1200;
function protegerDatos(text){let count=0;const r=t=>{count++;return t};
  const out=text.replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi,()=>r("[correo]"))
    .replace(/\b3\d{9}\b/g,()=>r("[celular]")).replace(/\b\d{6,10}\b/g,()=>r("[documento]"));
  return {text:out,count};}
const normalize=t=>t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
const isHighImpact=t=>/\b(dolor\w*|medicamento\w*|sintoma\w*|diagnostico\w*|nota\w*|sacar\w*|expuls\w*|permanencia\w*|dinero\w*|prestamo\w*)\b/.test(normalize(t));
const knowledge=[
 {id:"sesiones",title:"Calendario de sesiones",match:/sesion|horario|clase|cuando.*ia/,answer:"La sesión de IA es los miércoles de 2:00 p. m. a 4:00 p. m., en el espacio de formación del clan. Lleva tu computador y las preguntas que quieras resolver.",detail:"Ejemplo académico: sesión de inteligencia artificial, miércoles, 2:00–4:00 p. m. Estos horarios son ficticios y deben validarse con el coach."},
 {id:"entregas",title:"Guía del proyecto · Semana 3",match:/entrega|proyecto|fecha limite/,answer:"La entrega final del proyecto está prevista para el viernes 11 de diciembre a las 6:00 p. m. Incluye tu maqueta, las reglas de IA responsable y la matriz de selección de modelos.",detail:"Ejemplo académico: entrega final el 11 de diciembre de 2026 a las 6:00 p. m. Fecha ficticia, pendiente de confirmación por el clan."},
 {id:"reglas",title:"Acuerdos de convivencia del clan",match:/regla|convivencia|respeto|acuerdo/,answer:"Nuestros acuerdos son: tratar a todas las personas con respeto, colaborar sin copiar entregables y cuidar los datos personales. Las dudas sobre situaciones individuales las revisa un coach.",detail:"Acuerdos de ejemplo: respeto, colaboración, autoría y protección de datos. No corresponden a un reglamento oficial."},
 {id:"recursos",title:"Biblioteca de aprendizaje",match:/recurso|material|biblioteca|aprender/,answer:"En la biblioteca del clan encontrarás guías de JavaScript, ejercicios de diseño de interfaces y una introducción a la IA responsable. Puedes pedirle al coach los materiales de la semana.",detail:"Biblioteca de ejemplo: JavaScript, UX y diseño de interfaces, introducción a IA responsable. No hay enlaces externos conectados en esta simulación."},
 {id:"asistencia",title:"Guía de participación",match:/asistencia|falta|ausencia|asistir/,answer:"Si no puedes asistir a una sesión, avisa a tu coach y solicita el material de recuperación. El seguimiento de cada caso siempre lo hace una persona.",detail:"Guía de ejemplo: informar una ausencia al coach y solicitar material de recuperación. No implica decisiones sobre permanencia."},
 {id:"equipo",title:"Guía de trabajo colaborativo",match:/equipo|grupo|colabora/,answer:"Para el proyecto, forma un equipo de 3 personas y acuerden responsabilidades de diseño, desarrollo y documentación. Cada integrante debe participar en la presentación.",detail:"Ejemplo académico: equipos de 3 personas, con responsabilidades compartidas. Confirma las condiciones reales con el coach."}];
const findAnswer=t=>knowledge.find(k=>k.match.test(normalize(t)));
const DEFAULT_WEIGHTS=[40,20,30,10];
const CRITERIA=["Calidad","Costo","Privacidad","Latencia"];
const models=[
 {id:"api",name:"Comercial de frontera",subtitle:"Acceso por API",scores:[5,2,3,4]},
 {id:"local",name:"Abierto en servidor propio",subtitle:"Servidor propio / local",scores:[3,4,5,3]},
 {id:"proxy",name:"Abierto vía intermediario",subtitle:"Proveedor externo",scores:[4,4,3,3]}];
function adjustWeights(w,index,value){const res=[...w];const others=[0,1,2,3].filter(i=>i!==index);
  const rem=100-value;const total=others.reduce((s,i)=>s+w[i],0);let alloc=0;
  others.forEach((i,n)=>{const next=n===others.length-1?rem-alloc:Math.round(rem*(total?w[i]/total:1/others.length));res[i]=next;alloc+=next;});
  res[index]=value;return res;}
function rankModels(w,min){return models.map(m=>({...m,eligible:m.scores[2]>=min,score:m.scores.reduce((s,x,i)=>s+x*w[i]/100,0)})).sort((a,b)=>b.score-a.score);}

// ===== Utilidades DOM =====
const $=s=>document.querySelector(s);
const el=(tag,attrs={},...kids)=>{const e=document.createElement(tag);for(const[k,v]of Object.entries(attrs)){if(k==="class")e.className=v;else if(k.startsWith("on"))e.addEventListener(k.slice(2),v);else e.setAttribute(k,v);}kids.forEach(k=>e.append(k));return e;};

// ===== Tabs =====
document.querySelectorAll(".tab").forEach(t=>t.addEventListener("click",()=>{
  document.querySelectorAll(".tab").forEach(x=>{x.classList.toggle("active",x===t);x.setAttribute("aria-selected",x===t);});
  document.querySelectorAll(".panel").forEach(p=>p.classList.toggle("active",p.id===t.dataset.tab));}));

// ===== Diálogos =====
document.querySelectorAll("[data-close]").forEach(b=>b.addEventListener("click",()=>b.closest("dialog").close()));
function openCoach(){$("#coachText").textContent="Una persona del equipo revisará tu caso con confidencialidad.";$("#sendCoach").disabled=false;$("#sendCoach").textContent="Simular solicitud";$("#coachDialog").showModal();}
document.querySelectorAll(".open-coach").forEach(b=>b.addEventListener("click",openCoach));
$("#sendCoach").addEventListener("click",e=>{e.target.disabled=true;e.target.textContent="Solicitud completada";$("#coachText").textContent="✅ Solicitud simulada enviada. Un coach te contactará (simulación: no se envió ningún dato).";});
function openSource(doc){$("#sourceTitle").textContent=doc.title;$("#sourceDetail").textContent=doc.detail;$("#sourceDialog").showModal();}

// ===== Chat =====
const messages=$("#messages"),input=$("#input");let busy=false;
knowledge.forEach(k=>$("#sources").append(el("li",{},el("button",{class:"link",type:"button",onclick:()=>openSource(k)},k.title))));
["¿Cuándo es la sesión de IA?","¿Cuál es la fecha de entrega del proyecto?","¿Cuáles son las reglas del clan?","Me duele la cabeza, ¿qué medicamento tomo?"]
  .forEach(s=>$("#suggestions").append(el("button",{class:"chip",type:"button",onclick:()=>send(s)},s)));
function addMsg(node){messages.append(node);messages.scrollTop=messages.scrollHeight;}
function send(raw){const text=raw.trim();if(!text||busy)return;busy=true;
  const {text:safe,count}=protegerDatos(text);
  const u=el("div",{class:"msg user"},el("p",{},safe));
  if(count)u.append(el("div",{class:"meta"},`🔒 ${count} dato${count>1?"s":""} protegido${count>1?"s":""}`));
  addMsg(u);input.value="";
  const thinking=el("div",{class:"msg bot thinking"},el("p",{},"Pensando…"));addMsg(thinking);
  setTimeout(()=>{thinking.remove();busy=false;
    if(isHighImpact(safe)){addMsg(el("div",{class:"msg bot blocked"},el("p",{},"Este tema es de alto impacto (salud, notas, permanencia o dinero). Por tu bienestar, no lo respondo de forma automática: lo debe revisar una persona."),
      el("div",{class:"meta"},el("button",{class:"link",type:"button",onclick:openCoach},"Hablar con un coach"))));return;}
    const doc=findAnswer(safe);
    if(doc){addMsg(el("div",{class:"msg bot"},el("p",{},doc.answer),el("div",{class:"meta"},"Fuente: ",el("button",{class:"link",type:"button",onclick:()=>openSource(doc)},doc.title)," · Confianza alta")));}
    else addMsg(el("div",{class:"msg bot"},el("p",{},"No encontré esa información en las fuentes del clan y prefiero no inventarla."),
      el("div",{class:"meta"},el("button",{class:"link",type:"button",onclick:()=>input.focus()},"Reformular pregunta")," · ",el("button",{class:"link",type:"button",onclick:openCoach},"Preguntar a un coach"))));
  },RESPONSE_DELAY);}
$("#composer").addEventListener("submit",e=>{e.preventDefault();send(input.value);});
input.addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();send(input.value);}});

// ===== IA responsable =====
[["Privacidad","Los datos personales se anonimizan antes de procesarse, según la Ley 1581 de 2012 de Colombia."],
 ["Mitigación de sesgos","Las respuestas usan solo fuentes del clan y se revisan para evitar trato desigual."],
 ["Explicabilidad","Cada respuesta muestra su fuente y el nivel de confianza."],
 ["Consentimiento","Se informa que es una IA simulada y no se guarda ninguna conversación."],
 ["Decisiones de alto impacto","Salud, notas, permanencia y dinero siempre se derivan a una persona."]]
 .forEach(([t,d],i)=>$("#rules").append(el("article",{class:"card"},el("small",{class:"muted"},`Regla ${i+1}`),el("h3",{},t),el("p",{},d))));
function updateTester(){const r=protegerDatos($("#testerInput").value);$("#testerOutput").textContent=r.text;$("#testerCount").textContent=r.count;}
$("#testerInput").addEventListener("input",updateTester);updateTester();

// ===== Matriz =====
let weights=[...DEFAULT_WEIGHTS];
CRITERIA.forEach((c,i)=>{const id="w"+i;
  $("#sliders").append(el("div",{class:"slider"},el("label",{for:id},c,el("span",{id:id+"v"})),
    el("input",{type:"range",id,min:"0",max:"100",step:"5","aria-label":"Peso de "+c,oninput:e=>{weights=adjustWeights(weights,i,+e.target.value);renderMatrix();}})));});
$("#minimum").addEventListener("change",renderMatrix);
$("#reset").addEventListener("click",()=>{weights=[...DEFAULT_WEIGHTS];renderMatrix();});
function renderMatrix(){weights.forEach((w,i)=>{$("#w"+i).value=w;$("#w"+i+"v").textContent=w+"%";});
  const ranked=rankModels(weights,+$("#minimum").value);const winner=ranked.find(m=>m.eligible);
  const body=$("#modelRows");body.innerHTML="";
  ranked.forEach(m=>body.append(el("tr",{class:m===winner?"winner":m.eligible?"":"excluded"},
    el("td",{},m.name+(m===winner?" 🏆":""),el("small",{},m.eligible?m.subtitle:"Excluido por privacidad")),
    ...m.scores.map(s=>el("td",{},String(s))),el("td",{},el("strong",{},m.score.toFixed(2))))));
  $("#summary").textContent=winner?`Recomendado: ${winner.name} con ${winner.score.toFixed(2)} de 5.`:"Ningún modelo cumple la privacidad mínima.";}
renderMatrix();
