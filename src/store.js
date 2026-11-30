// Capa de datos separada: persistencia JSON con escritura atómica (tmp + rename).
const fs = require("node:fs");
const path = require("node:path");
const { seedTickets } = require("./seed");

class Store {
  constructor(filePath) {
    this.file = filePath;
    this.tickets = [];
    this.nextId = 1;
    this.load();
  }
  load() {
    if (fs.existsSync(this.file)) {
      try {
        const raw = JSON.parse(fs.readFileSync(this.file, "utf8"));
        this.tickets = Array.isArray(raw.tickets) ? raw.tickets : [];
        this.nextId = raw.nextId || (this.tickets.reduce((m, t) => Math.max(m, t.id), 0) + 1);
        return;
      } catch { /* archivo corrupto: se re-siembra */ }
    }
    this.tickets = seedTickets();
    this.nextId = this.tickets.reduce((m, t) => Math.max(m, t.id), 0) + 1;
    this.save();
  }
  save() {
    fs.mkdirSync(path.dirname(this.file), { recursive: true });
    const tmp = `${this.file}.tmp-${process.pid}`;
    fs.writeFileSync(tmp, JSON.stringify({ nextId: this.nextId, tickets: this.tickets }, null, 2), "utf8");
    fs.renameSync(tmp, this.file); // atómico en el mismo filesystem
  }
  all() { return this.tickets; }
  get(id) { return this.tickets.find(t => t.id === Number(id)) || null; }
  add(ticket) { ticket.id = this.nextId++; this.tickets.push(ticket); this.save(); return ticket; }
  update(ticket) { this.save(); return ticket; }
}
module.exports = { Store };
