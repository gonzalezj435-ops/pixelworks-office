#!/usr/bin/env node
/* ============================================================
   Hook para Claude Code → PixelWorks
   ------------------------------------------------------------
   Claude Code ejecuta este script en cada evento y le manda el
   JSON del evento por stdin. Nosotros lo traducimos a un latido
   del puente para que el agente aparezca en la oficina.

   Nunca bloquea a Claude: si el puente está apagado, sale en
   silencio con código 0.

   Variables opcionales:
     PIXELWORKS_BRIDGE   URL del puente (def. http://localhost:5181)
     PIXELWORKS_AGENT    Nombre visible (def. carpeta del proyecto)
     PIXELWORKS_ROLE     Rol visible (def. "Claude Code")
   ============================================================ */
import { basename } from "node:path";

const BASE = (process.env.PIXELWORKS_BRIDGE || "http://localhost:5181").replace(/\/$/, "");

function readStdin() {
  return new Promise((resolve) => {
    let raw = "";
    if (process.stdin.isTTY) return resolve({});
    process.stdin.setEncoding("utf8");
    process.stdin.on("data", (chunk) => (raw += chunk));
    process.stdin.on("end", () => {
      try {
        resolve(raw.trim() ? JSON.parse(raw) : {});
      } catch {
        resolve({});
      }
    });
    process.stdin.on("error", () => resolve({}));
    // Claude Code no debe esperar más de 1,5 s por nosotros
    setTimeout(() => resolve({}), 1500);
  });
}

function clip(text, max = 90) {
  const t = String(text || "").replace(/\s+/g, " ").trim();
  return t.length > max ? `${t.slice(0, max - 1)}…` : t;
}

const TOOL_LABEL = {
  Read: "leyendo archivos",
  Write: "escribiendo archivos",
  Edit: "editando código",
  MultiEdit: "editando código",
  Bash: "ejecutando comandos",
  Glob: "buscando archivos",
  Grep: "buscando en el código",
  WebFetch: "consultando la web",
  WebSearch: "buscando en la web",
  Task: "delegando a un subagente",
  NotebookEdit: "editando un notebook"
};

async function post(path, body) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 1200);
  try {
    const res = await fetch(`${BASE}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: controller.signal
    });
    return res.ok;
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
}

const data = await readStdin();
const event = String(data.hook_event_name || data.event || "Heartbeat");
const cwd = String(data.cwd || process.cwd());
const project = basename(cwd);
const agent = process.env.PIXELWORKS_AGENT || "Claude Code";
const role = process.env.PIXELWORKS_ROLE || `Claude Code · ${project}`;

let state = "working";
let task = "Trabajando en el proyecto";
let message = "";
let kind = "info";

switch (event) {
  case "SessionStart":
    state = "idle";
    task = "Sesión iniciada";
    message = `Abrió ${basename(cwd)}`;
    break;
  case "UserPromptSubmit": {
    const prompt = clip(data.prompt, 80);
    state = "thinking";
    task = prompt || "Leyendo la instrucción";
    message = `Recibió: ${prompt}`;
    break;
  }
  case "PreToolUse": {
    const tool = String(data.tool_name || "herramienta");
    state = "working";
    task = TOOL_LABEL[tool] || `usando ${tool}`;
    message = `Ejecuta ${tool}`;
    kind = "tool";
    break;
  }
  case "PostToolUse": {
    const tool = String(data.tool_name || "herramienta");
    state = "working";
    task = TOOL_LABEL[tool] || `terminó ${tool}`;
    break;
  }
  case "Notification":
    state = "idle";
    task = clip(data.message, 70) || "Esperando tu respuesta";
    message = task;
    break;
  case "Stop":
    state = "done";
    task = "Turno terminado";
    message = "Terminó el turno";
    kind = "done";
    break;
  case "SubagentStop":
    state = "working";
    task = "Subagente terminado";
    break;
  case "SessionEnd":
    state = "offline";
    task = "Sesión cerrada";
    message = "Cerró la sesión";
    break;
  default:
    break;
}

const ok = await post("/api/heartbeat", { agent, role, state, task });
if (ok && message) await post("/api/event", { agent, text: message, kind });
process.exit(0);
