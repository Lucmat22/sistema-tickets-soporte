# Sistema de Tickets de Soporte Técnico

Sistema de mesa de ayuda (helpdesk) hecho con **Node.js puro, cero dependencias**: API REST con `node:http`, persistencia JSON con escritura atómica, capa de datos separada y un frontend vanilla servido por el mismo servidor.

> Modela el proceso real de soporte de **Lucmatek**, mi consultora de soporte técnico en Quito: así entra un equipo, se asigna a un técnico, se trabaja, se resuelve y se cierra — el mismo flujo que vive en nuestro portal de ingreso de equipos técnicos.

**Autor:** Lucas Matías Guanin Chusin / Lucmatek — Quito, Ecuador

## Qué demuestra

- **Modelado de un proceso de soporte real:** cliente, equipo, problema, prioridad, técnico asignado y comentarios con autor y fecha.
- **Máquina de estados estricta:** un ticket no puede saltarse pasos ni resucitar desde cerrado; las transiciones inválidas se rechazan con `409`.
- **API REST + frontend integrado:** el mismo servidor entrega la API (`/api/...`) y la página web (`public/`), sin frameworks en ningún lado.
- **Persistencia sin base de datos:** JSON con escritura atómica (archivo temporal + `rename`), con la capa de datos (`src/store.js`) separada del dominio (`src/tickets.js`) y del transporte HTTP (`src/server.js`).
- **Tests con `node:test`** sobre la lógica que importa: estados, prioridades, filtros y comentarios.

## Cómo correrlo

Requiere Node.js 18 o superior. Sin `npm install` (no hay dependencias).

```bash
npm start          # http://localhost:3000
npm test           # tests con node:test
```

La primera vez se siembran 8 tickets ficticios (PCs, redes, impresoras) en `data/tickets.json`.

## Máquina de estados

| Desde | Puede pasar a | Nota |
|---|---|---|
| `abierto` | `en_proceso` | Un técnico toma el caso |
| `en_proceso` | `resuelto` | Trabajo terminado, pendiente de confirmación |
| `resuelto` | `cerrado` | El cliente confirma |
| `resuelto` | `en_proceso` | **Reapertura:** el problema volvió |
| `cerrado` | — | Estado final, sin salida |

Ejemplos inválidos (responden `409`): `abierto → cerrado`, `abierto → resuelto`, `cerrado → abierto`.

## Endpoints

| Método | Ruta | Descripción |
|---|---|---|
| `GET` | `/api/health` | Salud del servicio |
| `GET` | `/api/tickets?q=&estado=&prioridad=&tecnico=` | Listar con búsqueda y filtros |
| `POST` | `/api/tickets` | Crear (`cliente`, `equipo`, `problema`, `prioridad`, `tecnico?`) |
| `GET` | `/api/tickets/:id` | Detalle con comentarios |
| `PATCH` | `/api/tickets/:id/estado` | Cambiar estado (`{ "estado": "en_proceso" }`) |
| `PATCH` | `/api/tickets/:id/asignar` | Asignar técnico (`{ "tecnico": "…" }`) |
| `POST` | `/api/tickets/:id/comentarios` | Comentar (`{ "autor": "…", "texto": "…" }`) |

Errores en JSON claro: `400` validación, `404` no encontrado, `409` transición inválida, `405` método no permitido.

Prioridades: `baja`, `media`, `alta`, `crítica` (se acepta `critica` sin tilde).

## Estructura

```
src/tickets.js   Dominio: prioridades, máquina de estados, validación, filtros
src/store.js     Capa de datos: JSON atómico + siembra
src/seed.js      8 tickets ficticios de tecnología
src/server.js    Servidor node:http: API REST + archivos estáticos
src/index.js     Arranque (PORT, por defecto 3000)
public/          Frontend vanilla: index.html, styles.css, app.js
test/            Tests con node:test (estados, prioridades, filtros, comentarios, API)
data/            tickets.json generado (ignorado por git)
```

## Licencia

MIT — ver [LICENSE](LICENSE).
