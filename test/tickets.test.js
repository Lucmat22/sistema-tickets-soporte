
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs"); const os = require("node:os"); const path = require("node:path");
const d = require("../src/tickets");
const { createServer } = require("../src/server");

test("transición válida: abierto → en_proceso → resuelto → cerrado", () => {
  const t = d.crearTicket({cliente:"Ana", equipo:"PC", problema:"No enciende", prioridad:"alta"}, {id:1});
  assert.equal(t.estado, "abierto");
  d.cambiarEstado(t, "en_proceso"); assert.equal(t.estado, "en_proceso");
  d.cambiarEstado(t, "resuelto"); assert.equal(t.estado, "resuelto");
  d.cambiarEstado(t, "cerrado"); assert.equal(t.estado, "cerrado");
});
test("reapertura válida: resuelto → en_proceso", () => {
  assert.equal(d.puedeTransicionar("resuelto", "en_proceso"), true);
  const t = { estado: "resuelto", comentarios: [] }; d.cambiarEstado(t, "en_proceso"); assert.equal(t.estado, "en_proceso");
});
test("transición inválida: abierto → cerrado directo es rechazada", () => {
  const t = d.crearTicket({cliente:"Ana", equipo:"PC", problema:"X"}, {id:2});
  assert.throws(() => d.cambiarEstado(t, "cerrado"), /Transición inválida/);
});
test("transición inválida: cerrado → abierto es rechazada (estado final)", () => {
  assert.equal(d.puedeTransicionar("cerrado", "abierto"), false);
  const t = { estado: "cerrado", comentarios: [] };
  assert.throws(() => d.cambiarEstado(t, "abierto"), /Transición inválida/);
});
test("transición inválida: abierto → resuelto salta un paso y es rechazada", () => {
  assert.equal(d.puedeTransicionar("abierto", "resuelto"), false);
});
test("prioridades: se normaliza critica → crítica y se rechaza una desconocida", () => {
  assert.equal(d.normalizarPrioridad("critica"), "crítica");
  assert.equal(d.normalizarPrioridad("urgentisima"), null);
  assert.throws(() => d.crearTicket({cliente:"A", equipo:"PC", problema:"X", prioridad:"urgentisima"}, {id:3}), /prioridad/);
});
test("creación: faltan campos obligatorios → error de validación", () => {
  assert.throws(() => d.crearTicket({cliente:"", equipo:"PC"}, {id:4}), /obligatorio/);
});
test("filtros: por estado, prioridad, técnico y búsqueda por texto", () => {
  const datos = [
    {id:1, cliente:"Mariana", equipo:"PC HP", problema:"No enciende", prioridad:"crítica", tecnico:"Carlos", estado:"abierto", comentarios:[]},
    {id:2, cliente:"Diego", equipo:"Router", problema:"Sin internet", prioridad:"baja", tecnico:"Lucía", estado:"cerrado", comentarios:[]},
  ];
  assert.equal(d.filtrarTickets(datos, {estado:"abierto"}).length, 1);
  assert.equal(d.filtrarTickets(datos, {prioridad:"critica"}).length, 1);
  assert.equal(d.filtrarTickets(datos, {tecnico:"luc"}).length, 1);
  assert.equal(d.filtrarTickets(datos, {q:"internet"})[0].id, 2);
  assert.equal(d.filtrarTickets(datos, {q:"inexistente"}).length, 0);
});
test("comentarios: se agregan con autor y fecha, y requieren ambos campos", () => {
  const t = d.crearTicket({cliente:"A", equipo:"PC", problema:"X"}, {id:5});
  const c = d.agregarComentario(t, {autor:"Carlos", texto:"Revisando"}, new Date("2026-11-20T10:00:00Z"));
  assert.equal(c.autor, "Carlos"); assert.equal(c.fecha, "2026-11-20T10:00:00.000Z"); assert.equal(t.comentarios.length, 1);
  assert.throws(() => d.agregarComentario(t, {autor:"", texto:"hola"}), /obligatorios/);
});
test("API: transición inválida devuelve 409 y la válida 200", async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "tickets-"));
  const server = createServer({ dataFile: path.join(dir, "t.json") });
  await new Promise(r => server.listen(0, r));
  const base = `http://127.0.0.1:${server.address().port}`;
  try {
    const bad = await fetch(`${base}/api/tickets/1/estado`, {method:"PATCH", headers:{"Content-Type":"application/json"}, body: JSON.stringify({estado:"cerrado"})});
    assert.equal(bad.status, 409);
    const ok = await fetch(`${base}/api/tickets/1/estado`, {method:"PATCH", headers:{"Content-Type":"application/json"}, body: JSON.stringify({estado:"resuelto"})});
    assert.equal(ok.status, 200); assert.equal((await ok.json()).estado, "resuelto");
    const created = await fetch(`${base}/api/tickets`, {method:"POST", headers:{"Content-Type":"application/json"}, body: JSON.stringify({cliente:"Prueba", equipo:"Impresora", problema:"No imprime", prioridad:"alta"})});
    assert.equal(created.status, 201);
  } finally { server.close(); fs.rmSync(dir, {recursive:true, force:true}); }
});
