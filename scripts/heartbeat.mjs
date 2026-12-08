#!/usr/bin/env node
/* ============================================================
   Reporta el estado de un agente al puente de PixelWorks.
   Uso:
     node scripts/heartbeat.mjs --agent "Luna" --state working \
       --task "Portada de diciembre" --role "Dirección creativa"
   Opciones:
     --url     URL del puente (def. http://localhost:5181)
     --event   Texto de evento para el chat de la oficina
     --kind    info | tool | done | error
     --loop    Repite el heartbeat cada N segundos (def. 30)
     --once    Envía un solo heartbeat (por defecto si no hay --loop)
   ============================================================ */
const args = process.argv.slice(2);
const get = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  if (i === -1) return fallback;
  const value = args[i + 1];
  return value && !value.startsWith("--") ? value : true;
};

const base = String(get("url", "http://localhost:5181")).replace(/\/$/, "");
const agent = String(get("agent", "Agente"));
const role = String(get("role", "Agente autónomo"));
const state = String(get("state", "working"));
const task = String(get("task", ""));
const event = get("event", "");
const kind = String(get("kind", "info"));
const loop = Number(get("loop", 0));

async function send() {
  const body = { agent, role, state, task };
  try {
    const res = await fetch(`${base}/api/heartbeat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    });
    if (!res.ok) throw new Error(`${res.status} ${await res.text()}`);
    if (event) {
      await fetch(`${base}/api/event`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ agent, text: event, kind })
      });
    }
    const data = await res.json();
    console.log(
      `[${new Date().toLocaleTimeString()}] ${data.agent.name} · ${data.agent.state}${task ? ` · ${task}` : ""}`
    );
  } catch (error) {
    console.error(`No se pudo hablar con el puente en ${base}: ${error.message}`);
    process.exitCode = 1;
    if (!loop) process.exit(1);
  }
}

await send();
if (loop > 0) {
  setInterval(send, Math.max(5, loop) * 1000);
}
