/* ============================================================
   Puente de agentes reales: polling del servidor local
   ============================================================ */
import { store } from "./store";
import type { LiveAgent, LiveEvent } from "../types";

const BASE =
  (import.meta.env.VITE_BRIDGE_URL as string | undefined) ??
  "http://localhost:5181";

const POLL_MS = 2500;

async function fetchState(signal: AbortSignal) {
  const res = await fetch(`${BASE}/api/state`, {
    signal,
    headers: { Accept: "application/json" },
    cache: "no-store"
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return (await res.json()) as {
    agents: LiveAgent[];
    events: LiveEvent[];
  };
}

/** Arranca el polling. Devuelve una función para detenerlo. */
export function startLiveBridge() {
  let stopped = false;
  let timer: number | undefined;
  let controller: AbortController | null = null;

  const tick = async () => {
    if (stopped) return;
    controller = new AbortController();
    const abortTimer = window.setTimeout(() => controller?.abort(), 2200);
    try {
      const data = await fetchState(controller.signal);
      if (stopped) return;
      store.setLive(
        "on",
        Array.isArray(data.agents) ? data.agents : [],
        Array.isArray(data.events) ? data.events : []
      );
    } catch {
      if (!stopped) {
        store.setLive("off", [], []);
      }
    } finally {
      window.clearTimeout(abortTimer);
      if (!stopped) timer = window.setTimeout(tick, POLL_MS);
    }
  };

  store.setLive("connecting", [], []);
  void tick();

  return () => {
    stopped = true;
    controller?.abort();
    if (timer) window.clearTimeout(timer);
    store.setLive("off", [], []);
  };
}

/** Envía un heartbeat de prueba (lo usa el botón del panel Agentes). */
export async function sendTestHeartbeat(name = "Agente de prueba") {
  const res = await fetch(`${BASE}/api/heartbeat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      agent: name,
      role: "Prueba de conexión",
      state: "working",
      task: "Comprobando el puente de PixelWorks"
    })
  });
  if (!res.ok) throw new Error(await res.text());
  return (await res.json()) as { ok: boolean };
}

export { BASE as BRIDGE_URL };
