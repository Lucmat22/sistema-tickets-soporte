// Dominio: tickets de soporte técnico y su máquina de estados.
const PRIORIDADES = ["baja", "media", "alta", "crítica"];
const ESTADOS = ["abierto", "en_proceso", "resuelto", "cerrado"];

// Transiciones permitidas. Todo lo que no esté aquí es inválido.
const TRANSICIONES = {
  abierto: ["en_proceso"],
  en_proceso: ["resuelto"],
  resuelto: ["cerrado", "en_proceso"], // cerrar, o reabrir si el problema vuelve
  cerrado: [],
};

function normalizarPrioridad(v) {
  if (typeof v !== "string") return null;
  const n = v.trim().toLowerCase();
  if (n === "critica") return "crítica";
  return PRIORIDADES.includes(n) ? n : null;
}
function normalizarEstado(v) {
  if (typeof v !== "string") return null;
  const n = v.trim().toLowerCase().replace(/\s+/g, "_");
  return ESTADOS.includes(n) ? n : null;
}
function puedeTransicionar(desde, hasta) {
  const d = normalizarEstado(desde), h = normalizarEstado(hasta);
  if (!d || !h) return false;
  return (TRANSICIONES[d] || []).includes(h);
}
function validarNuevoTicket(input = {}) {
  const errores = [];
  const cliente = typeof input.cliente === "string" ? input.cliente.trim() : "";
  const equipo = typeof input.equipo === "string" ? input.equipo.trim() : "";
  const problema = typeof input.problema === "string" ? input.problema.trim() : "";
  if (!cliente) errores.push("cliente es obligatorio");
  if (!equipo) errores.push("equipo es obligatorio");
  if (!problema) errores.push("problema es obligatorio");
  const prioridad = normalizarPrioridad(input.prioridad || "media");
  if (!prioridad) errores.push(`prioridad debe ser una de: ${PRIORIDADES.join(", ")}`);
  return { errores, datos: { cliente, equipo, problema, prioridad, tecnico: typeof input.tecnico === "string" && input.tecnico.trim() ? input.tecnico.trim() : null } };
}
function crearTicket(input, { id, ahora } = {}) {
  const { errores, datos } = validarNuevoTicket(input);
  if (errores.length) { const e = new Error(errores.join("; ")); e.code = "VALIDATION"; e.errores = errores; throw e; }
  const ts = (ahora || new Date()).toISOString();
  return { id, ...datos, estado: "abierto", comentarios: [], creadoEn: ts, actualizadoEn: ts };
}
function cambiarEstado(ticket, nuevoEstado) {
  const hasta = normalizarEstado(nuevoEstado);
  if (!hasta) { const e = new Error(`estado desconocido: ${nuevoEstado}`); e.code = "VALIDATION"; throw e; }
  if (!puedeTransicionar(ticket.estado, hasta)) {
    const permitidas = TRANSICIONES[ticket.estado] || [];
    const e = new Error(`Transición inválida: ${ticket.estado} → ${hasta}. Permitidas desde ${ticket.estado}: ${permitidas.length ? permitidas.join(", ") : "ninguna (estado final)"}`);
    e.code = "INVALID_TRANSITION"; throw e;
  }
  ticket.estado = hasta; ticket.actualizadoEn = new Date().toISOString(); return ticket;
}
function agregarComentario(ticket, { autor, texto } = {}, ahora) {
  const a = typeof autor === "string" ? autor.trim() : "";
  const t = typeof texto === "string" ? texto.trim() : "";
  if (!a || !t) { const e = new Error("autor y texto son obligatorios para comentar"); e.code = "VALIDATION"; throw e; }
  const c = { autor: a, texto: t, fecha: (ahora || new Date()).toISOString() };
  ticket.comentarios.push(c); ticket.actualizadoEn = c.fecha; return c;
}
function filtrarTickets(tickets, { q, estado, prioridad, tecnico } = {}) {
  let out = [...tickets];
  if (estado) { const e = normalizarEstado(estado); out = out.filter(t => t.estado === e); }
  if (prioridad) { const p = normalizarPrioridad(prioridad); out = out.filter(t => t.prioridad === p); }
  if (tecnico) { const s = tecnico.trim().toLowerCase(); out = out.filter(t => (t.tecnico || "").toLowerCase().includes(s)); }
  if (q) { const s = q.trim().toLowerCase(); out = out.filter(t => [t.cliente, t.equipo, t.problema, t.tecnico || ""].join(" ").toLowerCase().includes(s)); }
  return out;
}
module.exports = { PRIORIDADES, ESTADOS, TRANSICIONES, normalizarPrioridad, normalizarEstado, puedeTransicionar, validarNuevoTicket, crearTicket, cambiarEstado, agregarComentario, filtrarTickets };
