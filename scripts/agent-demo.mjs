#!/usr/bin/env node
/* ============================================================
   Demo de un agente real trabajando en la oficina.
   Simula el ciclo completo: recibe → piensa → trabaja → termina.
   Sirve para comprobar que el puente funciona antes de conectar
   Hermes, Claude Code, n8n o cualquier script propio.

   Uso:  node scripts/agent-demo.mjs
   ============================================================ */
const BASE = process.env.PIXELWORKS_BRIDGE || "http://localhost:5181";
const AGENT = process.env.AGENT_NAME || "Hermes";
const ROLE = process.env.AGENT_ROLE || "Orquestador de la agencia";

async function post(path, body) {
  const res = await fetch(`${BASE}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body)
  });
  if (!res.ok) throw new Error(`${path} → ${res.status} ${await res.text()}`);
  return res.json();
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

async function step(state, task, event, kind = "info") {
  await post("/api/heartbeat", { agent: AGENT, role: ROLE, state, task });
  if (event) await post("/api/event", { agent: AGENT, text: event, kind });
  console.log(`[${new Date().toLocaleTimeString()}] ${state.padEnd(8)} ${task}`);
}

console.log(`\n  Demostración en ${BASE}\n  Agente: ${AGENT}\n`);

await step("thinking", "Leyendo el brief de Camila", "Recibí el brief: sacar los KPIs de la semana", "info");
await wait(2600);
await step("working", "Consolidando métricas de las 3 cuentas", "Consultando los datos de las cuentas", "tool");
await wait(4200);
await step("working", "Redactando el resumen ejecutivo", "Preparando el informe para Gonzalo", "tool");
await wait(3600);
await step("done", "KPIs de la semana listos", "Informe listo: alcance +18%, leads +9%, conversión 4,2%", "done");

console.log("\n  Listo. Mira la Sala de Agentes IA (piso 4) y el panel Agentes.\n");
