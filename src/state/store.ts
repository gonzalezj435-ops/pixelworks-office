import { useSyncExternalStore } from "react";
import type {
  AgentStatus,
  AgentDef,
  Approval,
  BriefStatus,
  BriefTask,
  Courier,
  LiveAgent,
  LiveEvent,
  Message,
  PanelId,
  RoomEdit,
  Task
} from "../types";
import {
  AGENTS,
  INITIAL_APPROVALS,
  INITIAL_BRIEFS,
  INITIAL_MESSAGES,
  INITIAL_TASKS,
  ROOMS
} from "../data/content";
import { FLOOR_PRESETS, PROP_CATALOG, WALL_PRESETS } from "../data/catalog";
import { getRoom } from "../engine/roomSpecs";
import { propSize } from "../engine/props";
import type { Prop } from "../engine/props";

export interface UIState {
  entered: boolean;
  panel: PanelId;
  floor: number;
  roomId: string | null;
  selectedAgent: string | null;
  selectedLive: string | null;
  tasks: Task[];
  approvals: Approval[];
  messages: Message[];
  agents: AgentDef[];
  briefs: BriefTask[];
  courier: Courier | null;
  roomEdits: Record<string, RoomEdit>;
  liveAgents: LiveAgent[];
  liveEvents: LiveEvent[];
  liveStatus: "off" | "connecting" | "on";
  editMode: boolean;
  editRoom: string | null;
  selectedProp: number | null;
  placeKind: string | null;
  styleRev: number;
  editBackup: RoomEdit | null;
  toast: { id: number; text: string; kind: "ok" | "info" | "warn" } | null;
  readApproval: string | null;
}

const KEY = "pixelworks-state-v1";

function load(): Partial<UIState> {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

/** Una delegación a medias no puede sobrevivir a un recargado: vuelve a pendiente. */
function restoreBriefs(saved: unknown): BriefTask[] {
  if (!Array.isArray(saved)) return INITIAL_BRIEFS;
  return (saved as BriefTask[]).map((b) =>
    b.status === "delegada" || b.status === "en-proceso"
      ? { ...b, status: "pendiente" as BriefStatus }
      : b
  );
}

/** Conserva estados guardados pero incorpora los roles nuevos del equipo. */
function restoreAgents(saved: unknown): AgentDef[] {
  if (!Array.isArray(saved)) return AGENTS;
  const byId = new Map((saved as AgentDef[]).map((a) => [a.id, a]));
  return AGENTS.map((a) => byId.get(a.id) ?? a);
}

function restoreRoomEdits(saved: unknown): Record<string, RoomEdit> {
  if (!saved || typeof saved !== "object") return {};
  const out: Record<string, RoomEdit> = {};
  for (const [id, edit] of Object.entries(saved as Record<string, RoomEdit>)) {
    if (
      edit &&
      Array.isArray(edit.props) &&
      edit.floorPaint &&
      edit.walls
    ) {
      out[id] = edit;
    }
  }
  return out;
}

function cloneEdit(edit: RoomEdit): RoomEdit {
  return {
    props: edit.props.map((p) => ({ ...p })),
    floorPaint: { ...edit.floorPaint },
    walls: { ...edit.walls }
  };
}

/** ¿La edición es idéntica al diseño original? Entonces no hace falta guardarla. */
function isDefaultEdit(roomId: string, edit: RoomEdit) {
  const spec = getRoom(roomId);
  if (!spec) return false;
  return (
    JSON.stringify(edit.props) === JSON.stringify(spec.props) &&
    JSON.stringify(edit.floorPaint) === JSON.stringify(spec.floorPaint) &&
    JSON.stringify(edit.walls) === JSON.stringify(spec.walls)
  );
}

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

const saved = load();

let state: UIState = {
  entered: false,
  panel: null,
  floor: 0,
  roomId: null,
  selectedAgent: null,
  selectedLive: null,
  tasks: (saved.tasks as Task[]) ?? INITIAL_TASKS,
  approvals: (saved.approvals as Approval[]) ?? INITIAL_APPROVALS,
  messages: (saved.messages as Message[]) ?? INITIAL_MESSAGES,
  agents: restoreAgents(saved.agents),
  briefs: restoreBriefs(saved.briefs),
  courier: null,
  roomEdits: restoreRoomEdits(saved.roomEdits),
  liveAgents: [],
  liveEvents: [],
  liveStatus: "off",
  editMode: false,
  editRoom: null,
  selectedProp: null,
  placeKind: null,
  styleRev: 0,
  editBackup: null,
  toast: null,
  readApproval: null
};

const subs = new Set<() => void>();

function emit() {
  subs.forEach((fn) => fn());
}

let toastId = 1;

/* Temporizadores de la delegación. Se limpian al reiniciar el día. */
const briefTimers: number[] = [];

function later(fn: () => void, ms: number) {
  briefTimers.push(window.setTimeout(fn, ms));
}

function clearBriefTimers() {
  briefTimers.forEach((id) => window.clearTimeout(id));
  briefTimers.length = 0;
}

function patchBrief(id: string, patch: Partial<BriefTask>) {
  store.set((s) => ({
    briefs: s.briefs.map((b) => (b.id === id ? { ...b, ...patch } : b))
  }));
}

function persist() {
  try {
    localStorage.setItem(
      KEY,
      JSON.stringify({
        tasks: state.tasks,
        approvals: state.approvals,
        messages: state.messages,
        agents: state.agents,
        briefs: state.briefs,
        roomEdits: state.roomEdits
      })
    );
  } catch {
    /* almacenamiento no disponible */
  }
}

export const store = {
  get(): UIState {
    return state;
  },
  set(patch: Partial<UIState> | ((s: UIState) => Partial<UIState>)) {
    const p = typeof patch === "function" ? patch(state) : patch;
    state = { ...state, ...p };
    if (
      "tasks" in p ||
      "approvals" in p ||
      "messages" in p ||
      "agents" in p ||
      "briefs" in p ||
      "roomEdits" in p
    ) {
      persist();
    }
    emit();
  },
  subscribe(fn: () => void) {
    subs.add(fn);
    return () => {
      subs.delete(fn);
    };
  },
  enter() {
    store.set({ entered: true, panel: null });
  },
  exit() {
    store.set({
      entered: false,
      panel: null,
      editMode: false,
      editRoom: null,
      selectedProp: null,
      placeKind: null,
      editBackup: null
    });
  },
  setPanel(panel: PanelId) {
    store.set({ panel });
  },
  setFloor(floor: number) {
    store.set({ floor });
  },
  setRoom(roomId: string | null) {
    store.set({ roomId });
  },
  toast(text: string, kind: "ok" | "info" | "warn" = "info") {
    const id = toastId++;
    store.set({ toast: { id, text, kind } });
    window.setTimeout(() => {
      if (store.get().toast?.id === id) store.set({ toast: null });
    }, 2800);
  },
  setAgentStatus(agentId: string, status: AgentStatus, task?: string) {
    store.set((s) => ({
      agents: s.agents.map((a) =>
        a.id === agentId ? { ...a, status, task: task ?? a.task } : a
      )
    }));
  },
  addTask(title: string, agentId: string) {
    const task: Task = {
      id: "t" + Date.now(),
      title,
      agentId,
      status: "pendiente",
      due: "esta semana"
    };
    store.set((s) => ({ tasks: [task, ...s.tasks] }));
    store.toast("Tarea agregada al tablero", "ok");
  },
  advanceTask(taskId: string) {
    store.set((s) => ({
      tasks: s.tasks.map((t) =>
        t.id === taskId
          ? {
              ...t,
              status:
                t.status === "pendiente"
                  ? "en curso"
                  : t.status === "en curso"
                    ? "hecho"
                    : "pendiente"
            }
          : t
      )
    }));
  },
  resolveApproval(id: string, approved: boolean) {
    const approval = state.approvals.find((a) => a.id === id);
    store.set((s) => ({
      approvals: s.approvals.map((a) =>
        a.id === id
          ? { ...a, status: approved ? "aprobado" : "rechazado" }
          : a
      )
    }));
    if (approval) {
      store.setAgentStatus(
        approval.agentId,
        approved ? "trabajando" : "esperando",
        approved
          ? "Ejecutando acción aprobada"
          : "Acción rechazada, esperando instrucciones"
      );
      store.toast(
        approved ? "Aprobado. El agente puede continuar." : "Rechazado. El agente se detuvo.",
        approved ? "ok" : "warn"
      );
    }
  },
  readMessage(id: string) {
    store.set((s) => ({
      messages: s.messages.map((m) => (m.id === id ? { ...m, read: true } : m))
    }));
  },
  selectAgent(id: string | null) {
    store.set({ selectedAgent: id, selectedLive: null });
  },
  selectLive(id: string | null) {
    store.set({ selectedLive: id, selectedAgent: null });
  },
  setLive(
    status: UIState["liveStatus"],
    agents: LiveAgent[],
    events: LiveEvent[]
  ) {
    store.set({ liveStatus: status, liveAgents: agents, liveEvents: events });
  },
  /* ---------------- editor de salas ---------------- */
  beginEdit(roomId: string) {
    const spec = getRoom(roomId);
    if (!spec) {
      store.toast("Esa sala no existe.", "warn");
      return;
    }
    const existing = state.roomEdits[roomId];
    const edit: RoomEdit = existing
      ? cloneEdit(existing)
      : {
          props: spec.props.map((p) => ({ ...p })),
          floorPaint: { ...spec.floorPaint },
          walls: { ...spec.walls }
        };
    store.set({
      editMode: true,
      editRoom: roomId,
      selectedProp: null,
      placeKind: null,
      editBackup: existing ? cloneEdit(existing) : null,
      roomEdits: { ...state.roomEdits, [roomId]: edit },
      panel: "editor"
    });
    store.toast("Editor activo: elige un mueble o arrástralo en la sala.", "info");
  },
  endEdit(save: boolean) {
    const roomId = state.editRoom;
    if (!roomId) {
      store.set({ editMode: false, panel: null });
      return;
    }
    const next = { ...state.roomEdits };
    let rev = state.styleRev;
    if (!save) {
      if (state.editBackup) next[roomId] = cloneEdit(state.editBackup);
      else delete next[roomId];
      rev += 1;
    } else if (next[roomId] && isDefaultEdit(roomId, next[roomId])) {
      // volver al diseño original no debe congelar la sala para siempre
      delete next[roomId];
      rev += 1;
    }
    store.set({
      roomEdits: next,
      editMode: false,
      editRoom: null,
      selectedProp: null,
      placeKind: null,
      editBackup: null,
      panel: null,
      styleRev: rev
    });
    store.toast(
      save ? "Sala guardada en este navegador." : "Cambios descartados.",
      save ? "ok" : "info"
    );
  },
  setPlaceKind(kind: string | null) {
    store.set({ placeKind: kind, selectedProp: kind ? null : state.selectedProp });
  },
  addProp(kind: string, cx: number, cy: number) {
    const roomId = state.editRoom;
    if (!roomId) return;
    const edit = state.roomEdits[roomId];
    const spec = getRoom(roomId);
    if (!edit || !spec) return;
    const item = PROP_CATALOG.find((i) => i.kind === kind);
    const s = propSize({ kind, x: 0, y: 0 });
    const x =
      Math.round(
        clamp(cx - s.w / 2, 0.15, Math.max(0.15, spec.w - s.w - 0.15)) * 4
      ) / 4;
    const y =
      Math.round(
        clamp(cy - s.d / 2, 0.15, Math.max(0.15, spec.h - s.d - 0.15)) * 4
      ) / 4;
    const prop: Prop = { kind, x, y, c: item?.c, c2: item?.c2 };
    store.set({
      roomEdits: {
        ...state.roomEdits,
        [roomId]: { ...edit, props: [...edit.props, prop] }
      },
      selectedProp: edit.props.length
    });
  },
  updateProp(index: number, patch: Partial<Prop>) {
    const roomId = state.editRoom;
    if (!roomId) return;
    const edit = state.roomEdits[roomId];
    if (!edit || !edit.props[index]) return;
    const props = edit.props.map((p, i) =>
      i === index ? { ...p, ...patch } : p
    );
    store.set({
      roomEdits: { ...state.roomEdits, [roomId]: { ...edit, props } }
    });
  },
  nudgeProp(index: number, dx: number, dy: number) {
    const roomId = state.editRoom;
    if (!roomId) return;
    const edit = state.roomEdits[roomId];
    const spec = getRoom(roomId);
    const prop = edit?.props[index];
    if (!edit || !spec || !prop) return;
    const s = propSize(prop);
    const x = clamp(prop.x + dx, 0.15, Math.max(0.15, spec.w - s.w - 0.15));
    const y = clamp(prop.y + dy, 0.15, Math.max(0.15, spec.h - s.d - 0.15));
    store.updateProp(index, { x, y });
  },
  rotateProp(index: number) {
    const roomId = state.editRoom;
    if (!roomId) return;
    const edit = state.roomEdits[roomId];
    const spec = getRoom(roomId);
    const prop = edit?.props[index];
    if (!edit || !spec || !prop) return;
    const s = propSize(prop);
    const w = s.d;
    const d = s.w;
    const x = clamp(prop.x, 0.15, Math.max(0.15, spec.w - w - 0.15));
    const y = clamp(prop.y, 0.15, Math.max(0.15, spec.h - d - 0.15));
    store.updateProp(index, { w, d, x, y, rot: !prop.rot });
  },
  removeProp(index: number) {
    const roomId = state.editRoom;
    if (!roomId) return;
    const edit = state.roomEdits[roomId];
    if (!edit) return;
    store.set({
      roomEdits: {
        ...state.roomEdits,
        [roomId]: {
          ...edit,
          props: edit.props.filter((_, i) => i !== index)
        }
      },
      selectedProp: null
    });
  },
  selectProp(index: number | null) {
    store.set({ selectedProp: index });
  },
  applyFloorPreset(roomId: string, presetId: string) {
    const preset = FLOOR_PRESETS.find((p) => p.id === presetId);
    const edit = state.roomEdits[roomId];
    if (!preset || !edit) return;
    store.set({
      roomEdits: {
        ...state.roomEdits,
        [roomId]: { ...edit, floorPaint: { ...preset.paint } }
      },
      styleRev: state.styleRev + 1
    });
    store.toast(`Suelo: ${preset.label}`, "ok");
  },
  applyWallPreset(roomId: string, presetId: string) {
    const preset = WALL_PRESETS.find((p) => p.id === presetId);
    const edit = state.roomEdits[roomId];
    if (!preset || !edit) return;
    store.set({
      roomEdits: {
        ...state.roomEdits,
        [roomId]: { ...edit, walls: { ...preset.paint } }
      },
      styleRev: state.styleRev + 1
    });
    store.toast(`Pared: ${preset.label}`, "ok");
  },
  resetRoomEdit(roomId: string) {
    const spec = getRoom(roomId);
    if (!spec) return;
    const fresh: RoomEdit = {
      props: spec.props.map((p) => ({ ...p })),
      floorPaint: { ...spec.floorPaint },
      walls: { ...spec.walls }
    };
    store.set({
      roomEdits: { ...state.roomEdits, [roomId]: fresh },
      selectedProp: null,
      placeKind: null,
      styleRev: state.styleRev + 1
    });
    store.toast("Sala restablecida al diseño original.", "info");
  },
  delegateBrief(taskId: string) {
    const brief = state.briefs.find((b) => b.id === taskId);
    if (!brief || !brief.delegable) return;
    if (brief.status !== "pendiente") {
      store.toast("Ese brief ya está en marcha.", "warn");
      return;
    }
    if (state.courier && state.courier.phase !== "done") {
      store.toast("El mensajero sigue en camino. Espera a que vuelva.", "warn");
      return;
    }
    const agent = state.agents.find((a) => a.id === brief.agentId);
    const room = ROOMS.find((r) => r.id === agent?.roomId);
    if (!agent || !room) {
      store.toast("No encontré al agente responsable.", "warn");
      return;
    }

    const startedAt = Date.now();
    patchBrief(taskId, { status: "delegada" });
    store.set({
      courier: {
        taskId,
        agentId: agent.id,
        toRoom: room.id,
        toFloor: room.floor,
        phase: "pickup",
        startedAt
      }
    });
    store.setAgentStatus(agent.id, "pensando", brief.title);
    store.toast(`Camila envió el brief a ${agent.name} · ${room.short}`, "info");

    later(() => {
      store.set((s) => ({
        courier:
          s.courier && s.courier.taskId === taskId
            ? { ...s.courier, phase: "away" }
            : s.courier
      }));
      store.setAgentStatus(agent.id, "trabajando", brief.title);
      store.toast(`Mensajero en ${room.short}: ${agent.name} empezó a trabajar.`, "info");
    }, 2600);

    later(() => {
      patchBrief(taskId, { status: "en-proceso" });
    }, 5200);

    later(() => {
      patchBrief(taskId, { status: "lista" });
      store.set((s) => ({
        courier:
          s.courier && s.courier.taskId === taskId
            ? { ...s.courier, phase: "returning", startedAt: Date.now() }
            : s.courier
      }));
      store.setAgentStatus(
        agent.id,
        "completado",
        `Resultado entregado: ${brief.title}`
      );
      store.toast(`${agent.name} terminó. Camila recibió el resultado.`, "ok");
    }, 9400);

    later(() => {
      store.set((s) => ({
        courier: s.courier && s.courier.taskId === taskId ? null : s.courier
      }));
      store.toast("El resultado está en el panel de Camila.", "info");
    }, 12200);
  },
  completeBrief(taskId: string) {
    const brief = state.briefs.find((b) => b.id === taskId);
    if (!brief) return;
    patchBrief(taskId, { status: "hecha" });
    store.setAgentStatus(
      brief.agentId,
      "esperando",
      "Esperando la próxima instrucción de Camila"
    );
    store.toast("Brief cerrado. Camila actualizó tu día.", "ok");
  },
  resetBriefs() {
    clearBriefTimers();
    store.set({ briefs: INITIAL_BRIEFS, courier: null });
    store.toast("Brief del día reiniciado.", "info");
  },
  reset() {
    clearBriefTimers();
    state = {
      ...state,
      tasks: INITIAL_TASKS,
      approvals: INITIAL_APPROVALS,
      messages: INITIAL_MESSAGES,
      agents: AGENTS,
      briefs: INITIAL_BRIEFS,
      courier: null,
      liveAgents: [],
      liveEvents: [],
      editMode: false,
      editRoom: null,
      selectedProp: null,
      placeKind: null,
      editBackup: null,
      toast: null
    };
    persist();
    emit();
  }
};

export function useUI(): UIState {
  return useSyncExternalStore(store.subscribe, store.get, store.get);
}

export function pendingApprovals(s: UIState) {
  return s.approvals.filter((a) => a.status === "pendiente").length;
}

export function unreadMessages(s: UIState) {
  return s.messages.filter((m) => !m.read).length;
}

export function openTasks(s: UIState) {
  return s.tasks.filter((t) => t.status !== "hecho").length;
}

export function readyBriefs(s: UIState) {
  return s.briefs.filter((b) => b.status === "lista").length;
}

export function pendingBriefs(s: UIState) {
  return s.briefs.filter((b) => b.status === "pendiente").length;
}
