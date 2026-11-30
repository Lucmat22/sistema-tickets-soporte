// Datos semilla ficticios: ningún nombre ni empresa es real.
function seedTickets() {
  const base = "2026-11-20T09:00:00.000Z";
  const mk = (id, cliente, equipo, problema, prioridad, tecnico, estado, comentarios=[]) => ({
    id, cliente, equipo, problema, prioridad, tecnico, estado, comentarios, creadoEn: base, actualizadoEn: base,
  });
  return [
    mk(1, "Mariana Torres", "PC de escritorio HP ProDesk", "No enciende tras corte de luz, posible fuente dañada", "crítica", "Carlos Paredes", "en_proceso", [{autor:"Carlos Paredes", texto:"Se probó otra fuente: el equipo enciende. Se cotiza reemplazo.", fecha: base}]),
    mk(2, "Diego Salazar", "Red Wi-Fi oficina", "La red inalámbrica se cae cada tarde en hora pico", "alta", "Lucía Herrera", "abierto"),
    mk(3, "Camila Ríos", "Impresora Epson EcoTank L3250", "Imprime con rayas y atasca papel grueso", "media", null, "abierto"),
    mk(4, "Andrés Vega", "Laptop Lenovo IdeaPad", "Pantalla parpadea al mover la bisagra", "alta", "Carlos Paredes", "resuelto", [{autor:"Carlos Paredes", texto:"Se reemplazó el cable flex de pantalla y se verificó por 2 horas.", fecha: base}]),
    mk(5, "Fernanda Molina", "PC gamer armada", "Temperaturas altas y apagados jugando", "media", "Lucía Herrera", "en_proceso"),
    mk(6, "Roberto Cedeño", "Router TP-Link Archer", "Sin internet en el segundo piso, señal muy débil", "baja", null, "abierto"),
    mk(7, "Valeria Quishpe", "Impresora HP LaserJet", "Error de tóner aunque el cartucho es nuevo", "media", "Carlos Paredes", "cerrado", [{autor:"Valeria Quishpe", texto:"Confirmado, ya imprime bien. Gracias.", fecha: base}]),
    mk(8, "Santiago Bravo", "Servidor local de archivos", "Disco al 95% y copias de seguridad fallando", "crítica", "Lucía Herrera", "en_proceso"),
  ];
}
module.exports = { seedTickets };
