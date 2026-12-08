/* ============================================================
   PixelWorks · Puente de agentes reales
   ------------------------------------------------------------
   Servidor local sin dependencias. Cualquier agente (Claude Code,
   Hermes, n8n, un script) puede reportar su estado por HTTP y
   aparecer dentro de la oficina.

   Arranque:  npm run bridge
   Prueba:    curl -X POST http://localhost:5181/api/heartbeat \
                -H "Content-Type: application/json" \
                -d '{"agent":"Luna","role":"Dirección creativa","state":"working","task":"Portada de diciembre"}'
   ============================================================ */
import http from "node:http";
import { randomUUID } from "node:crypto";

const PORT = Number(process.env.PIXELWORKS_BRIDGE_PORT || 5181);
const TOKEN = process.env.PIXELWORKS_TOKEN || "";
const ONLINE_MS = 300_000;
const ASLEEP_MS = 1_800_000;

/** @type {Map<string, any>} */
const agents = new Map();
/** @type {any[]} */
const events = [];

const COLORS = [
  "#e8b04b",
  "#6fe3ff",
  "#4ad6c2",
  "#f08fb0",
  "#9d8cff",
  "#7fd47f",
  "#ff9c6e",
  "#8fd8f0"
];

function slug(value) {
  return String(value || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 48);
}

function colorFor(id) {
  let h = 0;
  for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) % 997;
  return COLORS[h % COLORS.length];
}

function presence(lastSeen) {
  const age = Date.now() - lastSeen;
  if (age <= ONLINE_MS) return "online";
  if (age <= ASLEEP_MS) return "asleep";
  return "offline";
}

function normalizeState(value) {
  const s = String(value || "").toLowerCase();
  if (["working", "trabajando", "work", "busy"].includes(s)) return "working";
  if (["thinking", "pensando", "planning"].includes(s)) return "thinking";
  if (["done", "complete", "completed", "listo", "terminado"].includes(s)) return "done";
  if (["asleep", "dormido", "sleep"].includes(s)) return "asleep";
  if (["offline", "away"].includes(s)) return "offline";
  return "idle";
}

const STATE_LABEL = {
  working: "trabajando",
  thinking: "pensando",
  done: "tarea completada",
  asleep: "inactivo",
  offline: "desconectado",
  idle: "esperando"
};

function snapshot() {
  const now = Date.now();
  return {
    now,
    agents: [...agents.values()]
      .map((a) => ({ ...a, presence: presence(a.lastSeen) }))
      .sort((a, b) => a.firstSeen - b.firstSeen),
    events: events.slice(0, 80)
  };
}

function json(res, status, body) {
  const text = JSON.stringify(body);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": Buffer.byteLength(text),
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Cache-Control": "no-store"
  });
  res.end(text);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = "";
    req.on("data", (chunk) => {
      raw += chunk;
      if (raw.length > 64_000) {
        reject(new Error("Cuerpo demasiado grande"));
        req.destroy();
      }
    });
    req.on("end", () => {
      if (!raw.trim()) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error("JSON inválido"));
      }
    });
    req.on("error", reject);
  });
}

function authorized(req, url) {
  if (!TOKEN) return true;
  const header = req.headers.authorization || "";
  if (header === `Bearer ${TOKEN}` || header === TOKEN) return true;
  return url?.searchParams.get("token") === TOKEN;
}

/**
 * Aplica un reporte de agente. Es el contrato universal: funciona igual
 * desde JSON, desde la URL (GET) o desde el CLI.
 */
function applyReport(body) {
  const name = String(body.agent || body.name || "").trim();
  if (!name) {
    return { status: 400, body: { error: "Falta el campo agent (o name)" } };
  }
  const id = slug(body.id || name) || randomUUID();
  const previous = agents.get(id);
  const now = Date.now();
  const agent = {
    id,
    name,
    role: String(body.role || previous?.role || "Agente autónomo").slice(0, 80),
    state: normalizeState(body.state ?? previous?.state),
    task: String(body.task ?? previous?.task ?? "").slice(0, 200),
    desk: Number.isFinite(Number(body.desk)) ? Number(body.desk) : previous?.desk ?? agents.size,
    color: String(body.color || previous?.color || colorFor(id)),
    firstSeen: previous?.firstSeen ?? now,
    lastSeen: now
  };
  agents.set(id, agent);

  const changed =
    !previous || previous.state !== agent.state || previous.task !== agent.task;
  if (changed) {
    events.unshift({
      id: randomUUID(),
      agent: agent.name,
      text: agent.task
        ? `${STATE_LABEL[agent.state] ?? agent.state} · ${agent.task}`
        : STATE_LABEL[agent.state] ?? agent.state,
      kind: agent.state === "done" ? "done" : "info",
      at: now
    });
    events.splice(80);
  }

  const explicitEvent = String(body.event || "").trim();
  if (explicitEvent) {
    events.unshift({
      id: randomUUID(),
      agent: agent.name,
      text: explicitEvent.slice(0, 240),
      kind: ["info", "tool", "done", "error"].includes(body.kind) ? body.kind : "info",
      at: now
    });
    events.splice(80);
  }

  return { status: 200, body: { ok: true, agent: { ...agent, presence: "online" } } };
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);

  if (req.method === "OPTIONS") {
    res.writeHead(204, {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Headers": "Content-Type, Authorization",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Max-Age": "86400"
    });
    return res.end();
  }

  if (url.pathname === "/api/health" && req.method === "GET") {
    return json(res, 200, { ok: true, service: "pixelworks-bridge", agents: agents.size });
  }

  if (url.pathname === "/api/state" && req.method === "GET") {
    return json(res, 200, snapshot());
  }

  if (url.pathname === "/api/report" && req.method === "GET") {
    if (!authorized(req, url)) return json(res, 401, { error: "Token inválido" });
    const body = Object.fromEntries(url.searchParams.entries());
    const out = applyReport(body);
    return json(res, out.status, out.body);
  }

  if (
    (url.pathname === "/api/heartbeat" || url.pathname === "/api/report") &&
    req.method === "POST"
  ) {
    if (!authorized(req, url)) return json(res, 401, { error: "Token inválido" });
    try {
      const body = await readBody(req);
      const out = applyReport(body);
      return json(res, out.status, out.body);
    } catch (error) {
      return json(res, 400, { error: String(error.message || error) });
    }
  }

  if (url.pathname === "/api/event" && req.method === "POST") {
    if (!authorized(req, url)) return json(res, 401, { error: "Token inválido" });
    try {
      const body = await readBody(req);
      const agent = String(body.agent || "Agente").trim();
      const text = String(body.text || "").trim();
      if (!text) return json(res, 400, { error: "Falta el campo text" });
      const event = {
        id: randomUUID(),
        agent,
        text: text.slice(0, 240),
        kind: ["info", "tool", "done", "error"].includes(body.kind) ? body.kind : "info",
        at: Date.now()
      };
      events.unshift(event);
      events.splice(80);
      return json(res, 200, { ok: true, event });
    } catch (error) {
      return json(res, 400, { error: String(error.message || error) });
    }
  }

  if (url.pathname === "/api/reset" && req.method === "POST") {
    if (!authorized(req, url)) return json(res, 401, { error: "Token inválido" });
    agents.clear();
    events.length = 0;
    return json(res, 200, { ok: true });
  }

  return json(res, 404, { error: "Ruta no encontrada" });
});

server.listen(PORT, "127.0.0.1", () => {
  console.log("");
  console.log("  PIXELWORKS · puente de agentes");
  console.log(`  http://localhost:${PORT}/api/state`);
  console.log("");
  console.log("  Heartbeat de prueba:");
  console.log(
    `  curl -X POST http://localhost:${PORT}/api/heartbeat -H "Content-Type: application/json" -d "{\\"agent\\":\\"Luna\\",\\"state\\":\\"working\\",\\"task\\":\\"Portada de diciembre\\"}"`
  );
  if (TOKEN) console.log("  Token requerido: Authorization: Bearer <PIXELWORKS_TOKEN>");
  console.log("");
});
