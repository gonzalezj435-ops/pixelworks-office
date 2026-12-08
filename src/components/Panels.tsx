import { useState } from "react";
import {
  BRIEF_KIND_LABEL,
  BRIEF_STATUS_LABEL,
  CALENDAR_EVENTS,
  ROOMS,
  STATUS_LABEL
} from "../data/content";
import {
  FLOOR_PRESETS,
  PROP_CATALOG,
  WALL_PRESETS
} from "../data/catalog";
import { BRIDGE_URL, sendTestHeartbeat } from "../state/live";
import {
  pendingApprovals,
  store,
  unreadMessages,
  useUI
} from "../state/store";
import { worldBus } from "../state/worldBus";
import type {
  AgentDef,
  AgentStatus,
  BriefTask,
  LiveState,
  PanelId,
  TaskStatus
} from "../types";
import { STATUS_COLOR } from "../engine/scene";
import { Icon } from "./Icon";
import Portrait from "./Portrait";

const LIVE_STATUS_LABEL: Record<LiveState, string> = {
  working: "trabajando",
  thinking: "pensando",
  idle: "esperando",
  done: "completado",
  asleep: "inactivo",
  offline: "desconectado"
};

const LIVE_PRESENCE_LABEL: Record<string, string> = {
  online: "en línea",
  asleep: "sin latido",
  offline: "fuera"
};

const FLOOR_META = [
  { f: 3, title: "PISO 4", sub: "Dirección y agentes IA" },
  { f: 2, title: "PISO 3", sub: "Clientes de la agencia" },
  { f: 1, title: "PISO 2", sub: "Operaciones" },
  { f: 0, title: "PLANTA BAJA", sub: "Recepción y acceso" }
];

const PANEL_TITLES: Record<string, { title: string; sub: string }> = {
  camila: { title: "CAMILA", sub: "Tu asistente personal · brief del día" },
  editor: { title: "EDITOR DE SALA", sub: "Muebles, suelo y paredes" },
  pisos: { title: "PISOS", sub: "Cuatro plantas · elige una sala" },
  agentes: { title: "AGENTES IA", sub: "Equipo creativo autónomo" },
  tareas: { title: "TAREAS", sub: "Tablero y centro de aprobaciones" },
  mensajes: { title: "MENSAJES", sub: "Bandeja de la agencia" },
  calendario: { title: "CALENDARIO", sub: "Diciembre 2026" },
  sala: { title: "SALA ACTUAL", sub: "Información de la habitación" },
  salir: { title: "SALIR", sub: "Cerrar la sesión de trabajo" }
};

const CLIENT_INFO: Record<
  string,
  { plan: string; contact: string; focus: string; metric: string; value: string }
> = {
  inmobiliaria: {
    plan: "Plan Growth",
    contact: "Carla Ruiz",
    focus: "Campaña de verano + 3 propiedades nuevas",
    metric: "Leads del mes",
    value: "128"
  },
  restaurante: {
    plan: "Plan Local",
    contact: "Diego Soto",
    focus: "Menú de diciembre y reseñas",
    metric: "Reseñas Google",
    value: "4,6 ★"
  },
  tienda: {
    plan: "Plan Ecommerce",
    contact: "Paula Vega",
    focus: "Catálogo, unboxing y teclado RGB",
    metric: "Conversión",
    value: "3,8%"
  }
};

function agentColors(a: AgentDef) {
  return {
    skin: a.skin,
    hair: a.hair,
    shirt: a.shirt,
    pants: "#2b3245",
    shoes: "#1d2433",
    accent: a.accent
  };
}

export default function PanelLayer() {
  const ui = useUI();
  const panel = ui.panel;
  if (!panel) return null;
  const meta = PANEL_TITLES[panel] ?? PANEL_TITLES.pisos;

  return (
    <>
      {panel !== "editor" && (
        <div className="panel-scrim" onClick={() => store.setPanel(null)} />
      )}
      <aside className={`panel panel-${panel}`} role="dialog" aria-label={meta.title}>
        <header className="panel-head">
          <div>
            <h2>{meta.title}</h2>
            <p>{meta.sub}</p>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={() => store.setPanel(null)}
            aria-label="Cerrar panel"
          >
            <Icon name="close" size={16} />
          </button>
        </header>
        <div className="panel-body">
          {panel === "camila" && <CamilaPanel />}
          {panel === "editor" && <EditorPanel />}
          {panel === "pisos" && <FloorsPanel />}
          {panel === "agentes" && <AgentsPanel />}
          {panel === "tareas" && <TasksPanel />}
          {panel === "mensajes" && <MessagesPanel />}
          {panel === "calendario" && <CalendarPanel />}
          {panel === "sala" && <RoomPanel />}
          {panel === "salir" && <ExitPanel />}
        </div>
        <footer className="panel-foot">
          <span className="pulse" /> Demostración local · sin servicios conectados
        </footer>
      </aside>
    </>
  );
}

/* ======================= CAMILA · ASISTENTE ======================= */
const CAMILA_STYLE = {
  skin: "#f0c49a",
  hair: "#3a2b23",
  shirt: "#e8b04b",
  pants: "#2b3245",
  shoes: "#1d2433",
  accent: "#6fe3ff"
};

function CamilaPanel() {
  const ui = useUI();
  const [analysis, setAnalysis] = useState(false);
  const pending = ui.briefs.filter((b) => b.status === "pendiente").length;
  const delegable = ui.briefs.filter(
    (b) => b.delegable && b.status === "pendiente"
  ).length;
  const ready = ui.briefs.filter((b) => b.status === "lista").length;
  const done = ui.briefs.filter((b) => b.status === "hecha").length;
  const busy = !!ui.courier && ui.courier.phase !== "done";
  const courier = ui.courier;
  const courierAgent = courier
    ? ui.agents.find((a) => a.id === courier.agentId)
    : null;
  const next = ui.briefs.find(
    (b) => b.priority === "alta" && b.status === "pendiente"
  );

  return (
    <div className="camila">
      <section className="camila-hero">
        <Portrait person={CAMILA_STYLE} size={66} />
        <div className="camila-hello">
          <span className="camila-date">VIERNES 4 DE DICIEMBRE</span>
          <h3>Buenos días, Gonzalo</h3>
          <p>
            Te armé el brief de hoy. Puedo delegar lo que no necesita tu firma y
            dejarte solo las decisiones importantes.
          </p>
        </div>
      </section>

      <div className="camila-stats">
        <div>
          <strong>{pending}</strong>
          <span>por hacer</span>
        </div>
        <div>
          <strong>{delegable}</strong>
          <span>delegables</span>
        </div>
        <div>
          <strong>{ready}</strong>
          <span>resultados</span>
        </div>
        <div>
          <strong>{done}</strong>
          <span>cerradas</span>
        </div>
      </div>

      <div className="camila-actions">
        <button
          type="button"
          className={`btn ${analysis ? "" : "primary"} wide`}
          onClick={() => setAnalysis((v) => !v)}
        >
          <Icon name="spark" size={13} />{" "}
          {analysis ? "Ocultar análisis" : "Analizar mi día"}
        </button>
        <button type="button" className="btn" onClick={() => store.resetBriefs()}>
          Reiniciar día
        </button>
      </div>

      {analysis && (
        <div className="analysis-box">
          <span className="mini-title">LECTURA DEL DÍA</span>
          <p>
            Tienes <b>{pending} frentes abiertos</b>.{" "}
            {delegable > 0
              ? `Puedo encargarme de ${delegable} sin tu firma.`
              : "Todos necesitan tu decisión."}
          </p>
          {next && (
            <p className="analysis-next">
              Empieza por <b>{next.title}</b>: lo puede resolver{" "}
              <b>{ui.agents.find((a) => a.id === next.agentId)?.name}</b>.
            </p>
          )}
          <ul>
            {ui.briefs
              .filter((b) => b.status === "pendiente" || b.status === "lista")
              .map((b) => {
                const agent = ui.agents.find((a) => a.id === b.agentId);
                const room = ROOMS.find((r) => r.id === agent?.roomId);
                return (
                  <li key={b.id}>
                    <b>{b.title}</b>
                    {" — "}
                    {b.delegable
                      ? `delegable a ${agent?.name ?? "un agente"} (${
                          room?.short ?? "sin sala"
                        }, piso ${(room?.floor ?? 0) + 1})`
                      : "necesita tu decisión"}
                    .
                  </li>
                );
              })}
          </ul>
        </div>
      )}

      {busy && courier && (
        <div className="courier-banner">
          <span className="courier-dot" />
          <div>
            <strong>
              {courier.phase === "pickup"
                ? "Mensajero recogiendo el brief"
                : courier.phase === "away"
                  ? `Mensajero en ${
                      ROOMS.find((r) => r.id === courier.toRoom)?.short ??
                      "el piso del agente"
                    }`
                  : "Mensajero volviendo con el resultado"}
            </strong>
            <small>
              {courierAgent
                ? `${courierAgent.name} · Piso ${courier.toFloor + 1}`
                : ""}
            </small>
          </div>
        </div>
      )}

      <section className="brief-list">
        <header className="block-head">
          <span className="mini-title">
            BRIEF DE HOY <b className="count">{ui.briefs.length}</b>
          </span>
          <span className="mini-sub">
            Tú decides lo que requiere aprobación. Camila delega el resto.
          </span>
        </header>

        {ui.briefs.map((b) => (
          <BriefCard key={b.id} brief={b} busy={busy} />
        ))}
      </section>

      <p className="note">
        Demostración: el mensajero, los agentes y los resultados son simulados.
        Cuando conectemos Hermes, este mismo flujo ejecutará tareas reales.
      </p>
    </div>
  );
}

function BriefCard({ brief, busy }: { brief: BriefTask; busy: boolean }) {
  const ui = useUI();
  const agent = ui.agents.find((a) => a.id === brief.agentId);
  const room = ROOMS.find((r) => r.id === agent?.roomId);
  const active = brief.status === "delegada" || brief.status === "en-proceso";
  const steps = brief.steps
    ?.map((s) => ui.agents.find((a) => a.id === s.agentId)?.name ?? s.agentId)
    .filter(Boolean);

  return (
    <article className={`brief-card ${brief.status}`}>
      <div className="brief-top">
        <span className="brief-time">{brief.time}</span>
        <span className={`priority ${brief.priority}`}>{brief.priority}</span>
        <span className={`brief-state ${brief.status}`}>
          {BRIEF_STATUS_LABEL[brief.status] ?? brief.status}
        </span>
      </div>

      <h4>{brief.title}</h4>
      <p className="brief-detail">{brief.detail}</p>

      <div className="brief-meta">
        <span className="brief-kind">
          {BRIEF_KIND_LABEL[brief.kind] ?? brief.kind}
        </span>
        {brief.client && <span className="brief-client">{brief.client}</span>}
        {agent && (
          <span
            className="agent-pill"
            style={{ borderColor: agent.accent + "66" }}
          >
            <i style={{ background: agent.accent }} />
            {agent.name} · {agent.role}
            {room ? ` · Piso ${room.floor + 1}` : ""}
          </span>
        )}
      </div>

      {steps && steps.length > 1 && (
        <div className="brief-steps">
          {steps.map((name, i) => (
            <span key={`${brief.id}-${name}-${i}`}>
              {i > 0 && <em>→</em>} {name}
            </span>
          ))}
        </div>
      )}

      {brief.status === "lista" && brief.result && (
        <div className="brief-result">
          <span className="mini-title">RESULTADO</span>
          <p>{brief.result}</p>
        </div>
      )}

      <div className="brief-actions">
        {brief.action && brief.status === "pendiente" && (
          <button
            type="button"
            className="btn"
            onClick={() => store.setPanel(brief.action!.panel)}
          >
            {brief.action.label}
          </button>
        )}

        {brief.delegable && brief.status === "pendiente" && (
          <button
            type="button"
            className="btn primary"
            disabled={busy}
            onClick={() => store.delegateBrief(brief.id)}
          >
            <Icon name="send" size={12} />
            {busy ? "Mensajero ocupado" : `Delegar a ${agent?.name ?? "agente"}`}
          </button>
        )}

        {active && (
          <span className="brief-progress">
            <i />
            {brief.status === "delegada"
              ? "Mensajero en camino"
              : `${agent?.name ?? "El agente"} está trabajando`}
          </span>
        )}

        {brief.status === "lista" && (
          <>
            <button
              type="button"
              className="btn primary"
              onClick={() => store.completeBrief(brief.id)}
            >
              <Icon name="check" size={12} /> Marcar como hecha
            </button>
            {agent && (
              <button
                type="button"
                className="btn"
                onClick={() => worldBus.travel(agent.roomId)}
              >
                Ver a {agent.name}
              </button>
            )}
          </>
        )}

        {brief.status === "hecha" && (
          <span className="brief-done">
            <Icon name="check" size={12} /> Cerrada
          </span>
        )}
      </div>
    </article>
  );
}

/* ======================= EDITOR DE SALA ======================= */
function EditorPanel() {
  const ui = useUI();
  const [tab, setTab] = useState<"muebles" | "suelo" | "pared">("muebles");
  const roomId = ui.editRoom ?? ui.roomId;
  const room = ROOMS.find((r) => r.id === roomId);
  const edit = roomId ? ui.roomEdits[roomId] : undefined;
  const selected =
    edit && ui.selectedProp != null ? edit.props[ui.selectedProp] : null;
  const selectedItem = selected
    ? PROP_CATALOG.find((i) => i.kind === selected.kind)
    : null;

  if (!room || !edit) {
    return (
      <div className="editor-empty">
        <p>
          Entrá a una sala y pulsa <b>Editar</b> en la barra superior.
        </p>
      </div>
    );
  }

  return (
    <div className="editor">
      <div className="editor-room">
        <span className="editor-room-dot" style={{ background: room.accent }} />
        <div>
          <strong>{room.name}</strong>
          <small>
            Piso {room.floor + 1} · {edit.props.length} objetos
          </small>
        </div>
      </div>

      <div className="editor-tabs">
        {(["muebles", "suelo", "pared"] as const).map((t) => (
          <button
            key={t}
            type="button"
            className={`editor-tab${tab === t ? " on" : ""}`}
            onClick={() => setTab(t)}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === "muebles" && (
        <>
          <p className="editor-hint">
            Elige un mueble y haz clic en el suelo. Arrastra para mover,{" "}
            <b>R</b> gira y <b>Supr</b> elimina.
          </p>
          <div className="editor-grid">
            {PROP_CATALOG.map((item) => (
              <button
                key={item.kind}
                type="button"
                className={`editor-item${
                  ui.placeKind === item.kind ? " on" : ""
                }`}
                onClick={() =>
                  store.setPlaceKind(
                    ui.placeKind === item.kind ? null : item.kind
                  )
                }
                title={item.label}
              >
                <span
                  className="editor-swatch"
                  style={{
                    background: item.c ?? "#8a6a44",
                    borderColor: item.c2 ?? item.c ?? "#c9a071"
                  }}
                />
                <span>{item.label}</span>
              </button>
            ))}
          </div>

          <div className="editor-selected">
            <span className="mini-title">SELECCIONADO</span>
            {selected ? (
              <>
                <strong>{selectedItem?.label ?? selected.kind}</strong>
                <small>
                  x {selected.x.toFixed(2)} · y {selected.y.toFixed(2)}
                </small>
                <div className="btn-row">
                  <button
                    type="button"
                    className="btn"
                    onClick={() =>
                      ui.selectedProp != null && store.rotateProp(ui.selectedProp)
                    }
                  >
                    Girar (R)
                  </button>
                  <button
                    type="button"
                    className="btn"
                    onClick={() =>
                      ui.selectedProp != null && store.removeProp(ui.selectedProp)
                    }
                  >
                    Eliminar (Supr)
                  </button>
                </div>
              </>
            ) : (
              <p>Haz clic en un mueble de la sala para seleccionarlo.</p>
            )}
          </div>
        </>
      )}

      {tab === "suelo" && (
        <div className="preset-grid">
          {FLOOR_PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              className={`preset${
                edit.floorPaint.base === p.paint.base &&
                edit.floorPaint.a === p.paint.a
                  ? " on"
                  : ""
              }`}
              onClick={() => roomId && store.applyFloorPreset(roomId, p.id)}
            >
              <span className="preset-swatch">
                <i style={{ background: p.paint.a }} />
                <i style={{ background: p.paint.b }} />
                <i style={{ background: p.paint.base }} />
                <i style={{ background: p.paint.trim ?? p.paint.line }} />
              </span>
              <span>{p.label}</span>
            </button>
          ))}
        </div>
      )}

      {tab === "pared" && (
        <div className="preset-grid">
          {WALL_PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              className={`preset${
                edit.walls.base === p.paint.base &&
                edit.walls.left === p.paint.left
                  ? " on"
                  : ""
              }`}
              onClick={() => roomId && store.applyWallPreset(roomId, p.id)}
            >
              <span className="preset-swatch">
                <i style={{ background: p.paint.left }} />
                <i style={{ background: p.paint.right }} />
                <i style={{ background: p.paint.stripe }} />
                <i style={{ background: p.paint.base }} />
              </span>
              <span>{p.label}</span>
            </button>
          ))}
        </div>
      )}

      <div className="editor-actions">
        <button
          type="button"
          className="btn primary"
          onClick={() => store.endEdit(true)}
        >
          Guardar y salir
        </button>
        <button type="button" className="btn" onClick={() => store.endEdit(false)}>
          Descartar
        </button>
        <button
          type="button"
          className="btn danger"
          onClick={() => roomId && store.resetRoomEdit(roomId)}
        >
          Restablecer sala
        </button>
      </div>

      <p className="note">
        Se guarda en este navegador. Cuando conectemos Supabase, cada cliente
        tendrá su propia sala editable.
      </p>
    </div>
  );
}

/* ======================= PISOS ======================= */
function FloorsPanel() {
  const ui = useUI();
  return (
    <div className="floors">
      {FLOOR_META.map((fm) => {
        const rooms = ROOMS.filter((r) => r.floor === fm.f);
        return (
          <section key={fm.f} className="floor-block">
            <header className="floor-head">
              <span className="floor-title">{fm.title}</span>
              <span className="floor-sub">{fm.sub}</span>
            </header>
            {rooms.map((room) => {
              const here = ui.roomId === room.id;
              const agentsHere = ui.agents.filter((a) => a.roomId === room.id).length;
              return (
                <button
                  key={room.id}
                  type="button"
                  className={`room-row${here ? " here" : ""}`}
                  onClick={() => worldBus.travel(room.id)}
                >
                  <span className="room-dot" style={{ background: room.accent }} />
                  <span className="room-main">
                    <strong>{room.short}</strong>
                    <small>{room.desc}</small>
                  </span>
                  <span className="room-meta">
                    {agentsHere > 0 && <em>{agentsHere} IA</em>}
                    <span className="room-go">{here ? "AQUÍ" : "IR"}</span>
                  </span>
                </button>
              );
            })}
          </section>
        );
      })}
    </div>
  );
}

/* ======================= AGENTES ======================= */
function AgentsPanel() {
  const ui = useUI();
  const selected = ui.selectedAgent ?? ui.agents[0]?.id ?? null;
  const agent = ui.agents.find((a) => a.id === selected) ?? ui.agents[0];
  const liveSel = ui.liveAgents.find((a) => a.id === ui.selectedLive) ?? null;

  return (
    <div className="agents">
      <section className={`live-box live-${ui.liveStatus}`}>
        <div className="live-head">
          <span className={`live-dot live-${ui.liveStatus}`} />
          <strong>AGENTES EN VIVO</strong>
          <span className="live-state">
            {ui.liveStatus === "on"
              ? `${ui.liveAgents.filter((a) => a.presence === "online").length} en línea`
              : ui.liveStatus === "connecting"
                ? "conectando…"
                : "puente apagado"}
          </span>
        </div>

        {ui.liveStatus === "on" ? (
          ui.liveAgents.length > 0 ? (
            <div className="live-list">
              {[...ui.liveAgents]
                .sort((a, b) => {
                  const rank = { online: 0, asleep: 1, offline: 2 } as Record<string, number>;
                  return (rank[a.presence] ?? 3) - (rank[b.presence] ?? 3);
                })
                .map((a) => (
                  <button
                    key={a.id}
                    type="button"
                    className={`live-agent presence-${a.presence}${
                      a.id === ui.selectedLive ? " selected" : ""
                    }`}
                    onClick={() => store.selectLive(a.id)}
                    style={{
                      borderColor: a.id === ui.selectedLive ? a.color : undefined
                    }}
                  >
                    <i style={{ background: a.color }} />
                    <div className="live-agent-main">
                      <strong>
                        {a.name}
                        <small style={{ color: a.color }}>
                          {LIVE_STATUS_LABEL[a.state]}
                        </small>
                      </strong>
                      <span>{a.task || a.role}</span>
                    </div>
                    <em className={`presence ${a.presence}`}>
                      {LIVE_PRESENCE_LABEL[a.presence] ?? a.presence}
                    </em>
                  </button>
                ))}
            </div>
          ) : (
            <p className="live-empty">
              Conectado. Esperando el primer heartbeat de un agente.
            </p>
          )
        ) : (
          <p className="live-empty">
            {ui.liveStatus === "connecting"
              ? "Buscando el puente local…"
              : `No hay puente en ${BRIDGE_URL}. Arrancalo con npm run bridge.`}
          </p>
        )}

        {ui.liveEvents.length > 0 && (
          <div className="live-feed">
            {ui.liveEvents.slice(0, 5).map((e) => (
              <div key={e.id} className={`feed-${e.kind}`}>
                <b>{e.agent}</b> {e.text}
              </div>
            ))}
          </div>
        )}

        {liveSel && (
          <div className="live-detail" style={{ borderLeftColor: liveSel.color }}>
            <div className="live-detail-head">
              <strong>{liveSel.name}</strong>
              <span style={{ color: liveSel.color }}>
                {LIVE_STATUS_LABEL[liveSel.state]}
              </span>
            </div>
            <small>{liveSel.role}</small>
            <p>{liveSel.task || "Sin tarea reportada."}</p>
            <em className={`presence ${liveSel.presence}`}>
              {LIVE_PRESENCE_LABEL[liveSel.presence] ?? liveSel.presence}
            </em>
          </div>
        )}

        <div className="live-actions">
          <button
            type="button"
            className="btn"
            onClick={async () => {
              try {
                await sendTestHeartbeat();
                store.toast("Heartbeat enviado al puente.", "ok");
              } catch {
                store.toast(
                  "No se pudo conectar. Arrancá npm run bridge en pixelworks.",
                  "warn"
                );
              }
            }}
          >
            Probar conexión
          </button>
          <code>npm run bridge</code>
        </div>
      </section>

      <div className="agent-grid">
        {ui.agents.map((a) => (
          <button
            key={a.id}
            type="button"
            className={`agent-card${a.id === selected ? " selected" : ""}`}
            onClick={() => store.selectAgent(a.id)}
            style={{ borderColor: a.id === selected ? a.accent : undefined }}
          >
            <Portrait person={agentColors(a)} size={40} />
            <span className="agent-card-main">
              <strong>
                {a.name}
                <i style={{ background: STATUS_COLOR[a.status] }} />
              </strong>
              <small>{a.role}</small>
            </span>
          </button>
        ))}
      </div>

      {!liveSel && agent && (
        <section className="agent-detail">
          <div className="agent-hero">
            <Portrait person={agentColors(agent)} size={64} />
            <div>
              <h3>{agent.name}</h3>
              <p>{agent.role}</p>
              <span
                className="status-chip"
                style={{
                  color: STATUS_COLOR[agent.status],
                  borderColor: STATUS_COLOR[agent.status] + "66"
                }}
              >
                {STATUS_LABEL[agent.status]}
              </span>
            </div>
          </div>
          <p className="agent-bio">{agent.bio}</p>
          <div className="kv">
            <span>Tarea actual</span>
            <strong>{agent.task}</strong>
          </div>
          <div className="kv">
            <span>Sala</span>
            <strong>{ROOMS.find((r) => r.id === agent.roomId)?.name ?? "—"}</strong>
          </div>

          <div className="btn-row">
            <button
              type="button"
              className="btn primary"
              onClick={() => {
                store.addTask(`Informe de ${agent.name}`, agent.id);
                store.setAgentStatus(agent.id, "pensando", "Preparando informe para ti");
                store.toast(`${agent.name} recibió la instrucción`, "ok");
              }}
            >
              <Icon name="send" size={13} /> Pedir informe
            </button>
            <button
              type="button"
              className="btn"
              onClick={() => {
                worldBus.travel(agent.roomId);
              }}
            >
              Ir a su sala
            </button>
          </div>

          <div className="agent-actions">
            <span className="mini-title">Cambiar estado (demo)</span>
            <div className="chip-row">
              {(
                ["trabajando", "pensando", "esperando", "completado"] as AgentStatus[]
              ).map((st) => (
                <button
                  key={st}
                  type="button"
                  className={`chip${agent.status === st ? " on" : ""}`}
                  onClick={() => store.setAgentStatus(agent.id, st)}
                >
                  {STATUS_LABEL[st]}
                </button>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

/* ======================= TAREAS + APROBACIONES ======================= */
const TASK_COLOR: Record<TaskStatus, string> = {
  pendiente: "#93a4bb",
  "en curso": "#f0c24b",
  hecho: "#4fc27a"
};

function TasksPanel() {
  const ui = useUI();
  const [title, setTitle] = useState("");
  const [who, setWho] = useState(ui.agents[0]?.id ?? "luna");
  const pending = pendingApprovals(ui);
  const approvals = ui.approvals;

  return (
    <div className="tasks-panel">
      <section className="block">
        <header className="block-head">
          <span className="mini-title">
            CENTRO DE APROBACIONES
            {pending > 0 && <b className="count">{pending}</b>}
          </span>
          <span className="mini-sub">
            Publicar, enviar campañas o mover presupuesto requiere tu visto bueno.
          </span>
        </header>

        {approvals.map((ap) => {
          const agent = ui.agents.find((a) => a.id === ap.agentId);
          const resolved = ap.status !== "pendiente";
          return (
            <article
              key={ap.id}
              className={`approval${resolved ? " resolved " + ap.status : ""}`}
            >
              <div className="approval-top">
                <span className="approval-agent">
                  {agent ? agent.name : "Agente"}
                  <i className={`risk ${ap.risk}`}>riesgo {ap.risk}</i>
                </span>
                <span className={`approval-state ${ap.status}`}>
                  {ap.status === "pendiente"
                    ? "PENDIENTE"
                    : ap.status === "aprobado"
                      ? "APROBADO"
                      : "RECHAZADO"}
                </span>
              </div>
              <strong className="approval-title">{ap.title}</strong>
              <p className="approval-detail">{ap.detail}</p>
              {!resolved ? (
                <div className="btn-row tight">
                  <button
                    type="button"
                    className="btn ok"
                    onClick={() => store.resolveApproval(ap.id, true)}
                  >
                    <Icon name="check" size={13} /> Aprobar
                  </button>
                  <button
                    type="button"
                    className="btn bad"
                    onClick={() => store.resolveApproval(ap.id, false)}
                  >
                    <Icon name="cross" size={13} /> Rechazar
                  </button>
                </div>
              ) : (
                <p className="approval-note">
                  {ap.status === "aprobado"
                    ? "Autorizado. La acción queda registrada en la demo."
                    : "Detenido. Ninguna acción se ejecutó."}
                </p>
              )}
            </article>
          );
        })}

        {approvals.length === 0 && (
          <p className="empty">No hay solicitudes registradas.</p>
        )}
      </section>

      <section className="block">
        <header className="block-head">
          <span className="mini-title">TABLERO DE TAREAS</span>
          <span className="mini-sub">
            {ui.tasks.filter((t) => t.status !== "hecho").length} activas · toca el
            estado para avanzar
          </span>
        </header>

        <ul className="task-list">
          {ui.tasks.map((task) => {
            const agent = ui.agents.find((a) => a.id === task.agentId);
            const color = TASK_COLOR[task.status];
            return (
              <li key={task.id} className="task">
                <span className="task-agent" style={{ background: agent?.shirt ?? "#555" }} />
                <div className="task-main">
                  <strong>{task.title}</strong>
                  <small>
                    {agent?.name ?? "Sin asignar"}
                    {task.client ? ` · ${task.client}` : ""} · vence {task.due}
                  </small>
                </div>
                <button
                  type="button"
                  className="task-state"
                  style={{ color, borderColor: color + "55" }}
                  onClick={() => store.advanceTask(task.id)}
                  title="Avanzar estado"
                >
                  {task.status}
                </button>
              </li>
            );
          })}
        </ul>

        <div className="task-form">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Nueva tarea para el equipo…"
            onKeyDown={(e) => {
              if (e.key === "Enter" && title.trim()) {
                store.addTask(title.trim(), who);
                setTitle("");
              }
            }}
          />
          <select value={who} onChange={(e) => setWho(e.target.value)}>
            {ui.agents.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </select>
          <button
            type="button"
            className="btn primary"
            disabled={!title.trim()}
            onClick={() => {
              if (!title.trim()) return;
              store.addTask(title.trim(), who);
              setTitle("");
            }}
          >
            Añadir
          </button>
        </div>
      </section>
    </div>
  );
}

/* ======================= MENSAJES ======================= */
function MessagesPanel() {
  const ui = useUI();
  const [openId, setOpenId] = useState<string | null>(ui.messages[0]?.id ?? null);
  const [showReply, setShowReply] = useState(false);
  const open = ui.messages.find((m) => m.id === openId) ?? null;

  return (
    <div className="messages">
      <div className="msg-list">
        {ui.messages.map((m) => (
          <button
            key={m.id}
            type="button"
            className={`msg-row${m.read ? "" : " unread"}${openId === m.id ? " active" : ""}`}
            onClick={() => {
              setOpenId(m.id);
              setShowReply(false);
              store.readMessage(m.id);
            }}
          >
            <span className="msg-dot" style={{ opacity: m.read ? 0.25 : 1 }} />
            <span className="msg-row-main">
              <strong>{m.from}</strong>
              <small>{m.subject}</small>
            </span>
            <em>{m.time}</em>
          </button>
        ))}
      </div>

      {open ? (
        <article className="msg-read">
          <header>
            <span className="mini-title">{open.client?.toUpperCase() ?? "AGENCIA"}</span>
            <h3>{open.subject}</h3>
            <p>
              {open.from} · {open.time}
            </p>
          </header>
          <p className="msg-body">{open.body}</p>
          <div className="btn-row">
            <button
              type="button"
              className="btn"
              onClick={() => setShowReply((v) => !v)}
            >
              Responder
            </button>
            <button
              type="button"
              className="btn primary"
              onClick={() => {
                const task = `Responder a ${open.from.split("·")[0].trim()}`;
                store.addTask(task, ui.agents[0]?.id ?? "alex");
                store.toast("Respuesta encargada a un agente (demo)", "ok");
              }}
            >
              Delegar respuesta a IA
            </button>
          </div>
          {showReply && (
            <p className="note">
              El envío real de correo no está conectado en esta demo. Aquí solo se
              registra la intención y se crea una tarea para el agente.
            </p>
          )}
        </article>
      ) : (
        <p className="empty">Selecciona un mensaje para leerlo.</p>
      )}
    </div>
  );
}

/* ======================= CALENDARIO ======================= */
const WEEK = ["L", "M", "X", "J", "V", "S", "D"];

function CalendarPanel() {
  const [day, setDay] = useState(2);
  const year = 2026;
  const month = 11; // diciembre
  const first = new Date(year, month, 1);
  const startCol = (first.getDay() + 6) % 7; // lunes = 0
  const days = new Date(year, month + 1, 0).getDate();
  const cells: (number | null)[] = [];
  for (let i = 0; i < startCol; i++) cells.push(null);
  for (let d = 1; d <= days; d++) cells.push(d);
  while (cells.length % 7 !== 0) cells.push(null);

  const eventsDay = CALENDAR_EVENTS.filter((e) => e.day === day);

  return (
    <div className="calendar">
      <div className="cal-head">
        <strong>DICIEMBRE 2026</strong>
        <span className="mini-sub">{CALENDAR_EVENTS.length} eventos del equipo</span>
      </div>
      <div className="cal-grid cal-week">
        {WEEK.map((w) => (
          <span key={w}>{w}</span>
        ))}
      </div>
      <div className="cal-grid">
        {cells.map((d, i) => {
          if (d === null) return <span key={i} className="cal-day empty" />;
          const evs = CALENDAR_EVENTS.filter((e) => e.day === d);
          const isToday = d === 2;
          return (
            <button
              key={i}
              type="button"
              className={`cal-day${day === d ? " active" : ""}${isToday ? " today" : ""}`}
              onClick={() => setDay(d)}
            >
              <span>{d}</span>
              <i className="cal-dots">
                {evs.slice(0, 3).map((e, k) => (
                  <b key={k} className={e.kind} />
                ))}
              </i>
            </button>
          );
        })}
      </div>

      <div className="cal-events">
        <span className="mini-title">DÍA {day}</span>
        {eventsDay.length === 0 && <p className="empty">Sin eventos agendados.</p>}
        {eventsDay.map((e, i) => (
          <div key={i} className={`cal-event ${e.kind}`}>
            <span className="cal-event-dot" />
            <strong>{e.title}</strong>
            <em>{e.kind}</em>
          </div>
        ))}
      </div>

      <div className="cal-legend">
        <span><b className="campana" /> campaña</span>
        <span><b className="reunion" /> reunión</span>
        <span><b className="entrega" /> entrega</span>
        <span><b className="contenido" /> contenido</span>
      </div>
    </div>
  );
}

/* ======================= SALA ACTUAL ======================= */
function RoomPanel() {
  const ui = useUI();
  const room = ROOMS.find((r) => r.id === ui.roomId) ?? ROOMS[0];
  const client = CLIENT_INFO[room.id];
  const agentsHere = ui.agents.filter((a) => a.roomId === room.id);
  const here = ui.approvals.filter((a) => a.status === "pendiente");

  return (
    <div className="room-panel">
      <div className="room-banner" style={{ borderColor: room.accent }}>
        <span className="room-badge" style={{ background: room.accent }}>
          PISO {room.floor + 1}
        </span>
        <h3>{room.name}</h3>
        <p>{room.desc}</p>
      </div>

      {client && (
        <div className="client-card">
          <div className="client-top">
            <span className="client-plan">{client.plan}</span>
            <span className="client-metric">
              {client.metric}
              <strong>{client.value}</strong>
            </span>
          </div>
          <div className="kv">
            <span>Contacto</span>
            <strong>{client.contact}</strong>
          </div>
          <div className="kv">
            <span>Foco actual</span>
            <strong>{client.focus}</strong>
          </div>
          <p className="note">
            Cada cliente tiene su propia sala, agentes y métricas. En producción,
            estos datos viven aislados por cuenta en el backend.
          </p>
        </div>
      )}

      {room.id === "aprobaciones" && (
        <div className="block">
          <span className="mini-title">COLA DE APROBACIONES</span>
          {here.length === 0 && <p className="empty">Todo al día. Nada bloqueado.</p>}
          {here.map((ap) => (
            <div key={ap.id} className="mini-approval">
              <strong>{ap.title}</strong>
              <div className="btn-row tight">
                <button
                  type="button"
                  className="btn ok"
                  onClick={() => store.resolveApproval(ap.id, true)}
                >
                  Aprobar
                </button>
                <button
                  type="button"
                  className="btn bad"
                  onClick={() => store.resolveApproval(ap.id, false)}
                >
                  Rechazar
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="block">
        <span className="mini-title">QUIÉN ESTÁ AQUÍ</span>
        {agentsHere.length === 0 && <p className="empty">Nadie en esta sala ahora mismo.</p>}
        {agentsHere.map((a) => (
          <div key={a.id} className="who">
            <Portrait person={agentColors(a)} size={30} />
            <div>
              <strong>{a.name}</strong>
              <small style={{ color: STATUS_COLOR[a.status] }}>
                {STATUS_LABEL[a.status]}
              </small>
            </div>
          </div>
        ))}
      </div>

      <div className="btn-row">
        <button type="button" className="btn primary" onClick={() => store.setPanel("pisos")}>
          <Icon name="floors" size={13} /> Ver todos los pisos
        </button>
        <button
          type="button"
          className="btn"
          onClick={() => worldBus.travel("recepcion")}
        >
          Volver a recepción
        </button>
      </div>
    </div>
  );
}

/* ======================= SALIR ======================= */
function ExitPanel() {
  const ui = useUI();
  return (
    <div className="exit-panel">
      <div className="exit-art">
        <Portrait size={64} />
      </div>
      <h3>¿Salir de la agencia?</h3>
      <p>
        Tu progreso de demostración (tareas, aprobaciones y mensajes) se guarda en
        este navegador.
      </p>
      <div className="kv">
        <span>Tareas abiertas</span>
        <strong>{ui.tasks.filter((t) => t.status !== "hecho").length}</strong>
      </div>
      <div className="kv">
        <span>Aprobaciones pendientes</span>
        <strong>{pendingApprovals(ui)}</strong>
      </div>
      <div className="kv">
        <span>Mensajes sin leer</span>
        <strong>{unreadMessages(ui)}</strong>
      </div>
      <div className="btn-row">
        <button type="button" className="btn primary" onClick={() => store.setPanel(null)}>
          Seguir trabajando
        </button>
        <button type="button" className="btn bad" onClick={() => store.exit()}>
          <Icon name="exit" size={13} /> Cerrar sesión
        </button>
      </div>
      <button
        type="button"
        className="link-btn"
        onClick={() => {
          store.reset();
          store.toast("Datos de demostración restablecidos", "info");
        }}
      >
        Restablecer datos de la demo
      </button>
    </div>
  );
}
