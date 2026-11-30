
let actual = null;
const $ = s => document.querySelector(s);
async function cargar() {
  const qs = new URLSearchParams();
  if ($("#f-q").value) qs.set("q", $("#f-q").value);
  if ($("#f-estado").value) qs.set("estado", $("#f-estado").value);
  if ($("#f-prioridad").value) qs.set("prioridad", $("#f-prioridad").value);
  if ($("#f-tecnico").value) qs.set("tecnico", $("#f-tecnico").value);
  const r = await fetch("/api/tickets?" + qs); const d = await r.json();
  $("#lista").innerHTML = d.tickets.map(t => `<li data-id="${t.id}"><strong>#${t.id} ${t.equipo}</strong> — ${t.problema} <span class="badge">${t.estado.replace("_"," ")}</span> <span class="badge">${t.prioridad}</span> <small>${t.cliente}${t.tecnico ? " · "+t.tecnico : ""}</small></li>`).join("") || "<li>Sin resultados</li>";
  document.querySelectorAll("#lista li[data-id]").forEach(li => li.onclick = () => ver(Number(li.dataset.id)));
}
async function ver(id) {
  const r = await fetch("/api/tickets/" + id); const t = await r.json(); actual = t;
  $("#detalle").hidden = false;
  $("#detalle-body").innerHTML = `<p><strong>#${t.id} ${t.equipo}</strong> · ${t.estado.replace("_"," ")} · ${t.prioridad}</p><p>${t.problema}</p><p>Cliente: ${t.cliente} · Técnico: ${t.tecnico || "sin asignar"}</p><h3>Comentarios</h3>` + (t.comentarios.map(c => `<p><strong>${c.autor}</strong> <small>${c.fecha}</small><br>${c.texto}</p>`).join("") || "<p>Sin comentarios</p>");
}
$("#btn-filtrar").onclick = cargar;
$("#form-crear").onsubmit = async e => { e.preventDefault(); const fd = Object.fromEntries(new FormData(e.target)); if (!fd.tecnico) delete fd.tecnico; const r = await fetch("/api/tickets", {method:"POST", headers:{"Content-Type":"application/json"}, body: JSON.stringify(fd)}); $("#msg-crear").textContent = r.ok ? " ¡Creado!" : " Error: " + (await r.json()).error; e.target.reset(); cargar(); };
$("#form-comentario").onsubmit = async e => { e.preventDefault(); if (!actual) return; const fd = Object.fromEntries(new FormData(e.target)); const r = await fetch(`/api/tickets/${actual.id}/comentarios`, {method:"POST", headers:{"Content-Type":"application/json"}, body: JSON.stringify(fd)}); $("#msg-detalle").textContent = r.ok ? " Comentario agregado" : " Error"; e.target.reset(); ver(actual.id); cargar(); };
$("#btn-estado").onclick = async () => { if (!actual) return; const r = await fetch(`/api/tickets/${actual.id}/estado`, {method:"PATCH", headers:{"Content-Type":"application/json"}, body: JSON.stringify({estado: $("#nuevo-estado").value})}); const d = await r.json(); $("#msg-detalle").textContent = r.ok ? " Estado actualizado" : " " + d.error; if (r.ok) { ver(actual.id); cargar(); } };
$("#btn-asignar").onclick = async () => { if (!actual) return; const r = await fetch(`/api/tickets/${actual.id}/asignar`, {method:"PATCH", headers:{"Content-Type":"application/json"}, body: JSON.stringify({tecnico: $("#asignar-tecnico").value})}); $("#msg-detalle").textContent = r.ok ? " Asignado" : " Error"; ver(actual.id); cargar(); };
cargar();
