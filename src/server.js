// Servidor HTTP puro (node:http, cero dependencias): API REST + frontend estático.
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const { Store } = require("./store");
const domain = require("./tickets");

const PUBLIC = path.join(__dirname, "..", "public");
const MIME = { ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8" };

function sendJson(res, status, obj) { const b = JSON.stringify(obj); res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" }); res.end(b); }
function readBody(req) { return new Promise((resolve, reject) => { let d=""; req.on("data", c=>{d+=c; if(d.length>1e6) req.destroy();}); req.on("end",()=>{ if(!d.trim()) return resolve({}); try{resolve(JSON.parse(d))}catch{reject(Object.assign(new Error("JSON inválido en el cuerpo"),{code:"VALIDATION"}))} }); req.on("error", reject); }); }
function handleError(res, e) {
  if (e.code === "INVALID_TRANSITION") return sendJson(res, 409, { error: e.message, codigo: e.code });
  if (e.code === "VALIDATION") return sendJson(res, 400, { error: e.message, codigo: e.code, ...(e.errores?{errores:e.errores}:{}) });
  return sendJson(res, 500, { error: "Error interno" });
}

function createServer({ dataFile } = {}) {
  const store = new Store(dataFile || process.env.DATA_FILE || path.join(__dirname, "..", "data", "tickets.json"));
  const server = http.createServer(async (req, res) => {
    const url = new URL(req.url, "http://localhost");
    const p = url.pathname;
    try {
      if (p === "/api/health") return sendJson(res, 200, { ok: true, servicio: "sistema-tickets-soporte" });

      if (p === "/api/tickets" && req.method === "GET") {
        const tickets = domain.filtrarTickets(store.all(), { q: url.searchParams.get("q")||undefined, estado: url.searchParams.get("estado")||undefined, prioridad: url.searchParams.get("prioridad")||undefined, tecnico: url.searchParams.get("tecnico")||undefined });
        return sendJson(res, 200, { total: tickets.length, tickets });
      }
      if (p === "/api/tickets" && req.method === "POST") {
        const body = await readBody(req);
        const ticket = domain.crearTicket(body, { id: 0 });
        store.add(ticket);
        return sendJson(res, 201, ticket);
      }
      const m = p.match(/^\/api\/tickets\/(\d+)(\/(estado|asignar|comentarios))?$/);
      if (m) {
        const ticket = store.get(m[1]);
        if (!ticket) return sendJson(res, 404, { error: "Ticket no encontrado" });
        if (!m[2] && req.method === "GET") return sendJson(res, 200, ticket);
        if (m[3] === "estado" && req.method === "PATCH") { const b = await readBody(req); domain.cambiarEstado(ticket, b.estado); store.update(ticket); return sendJson(res, 200, ticket); }
        if (m[3] === "asignar" && req.method === "PATCH") { const b = await readBody(req); if (!b.tecnico || !String(b.tecnico).trim()) return sendJson(res, 400, { error: "tecnico es obligatorio" }); ticket.tecnico = String(b.tecnico).trim(); ticket.actualizadoEn = new Date().toISOString(); store.update(ticket); return sendJson(res, 200, ticket); }
        if (m[3] === "comentarios" && req.method === "POST") { const b = await readBody(req); const c = domain.agregarComentario(ticket, b); store.update(ticket); return sendJson(res, 201, c); }
        return sendJson(res, 405, { error: "Método no permitido" });
      }
      if (p.startsWith("/api/")) return sendJson(res, 404, { error: "Ruta no encontrada" });

      // Estáticos
      const file = p === "/" ? path.join(PUBLIC, "index.html") : path.join(PUBLIC, p);
      if (!file.startsWith(PUBLIC) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) return sendJson(res, 404, { error: "No encontrado" });
      res.writeHead(200, { "Content-Type": MIME[path.extname(file)] || "application/octet-stream" });
      return res.end(fs.readFileSync(file));
    } catch (e) { return handleError(res, e); }
  });
  server.store = store;
  return server;
}
module.exports = { createServer };
