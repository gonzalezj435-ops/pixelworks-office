import { useEffect, useMemo, useRef } from "react";
import {
  DH,
  DW,
  makeView,
  nameTag,
  paintBackdrop,
  paintFloor,
  paintWallShadow,
  paintWalls,
  screenToWorld,
  drawHabbo,
  drawHabboSit,
  tilePoly,
  P,
  type AvStyle,
  type View
} from "../engine/habbo";
import { paintProp, paintWallDecor, propBBox, propDepth, propSize, wallDecorBBox } from "../engine/props";
import { getRoom, type RoomSpec } from "../engine/roomSpecs";
import { label, poly, polyLine, r } from "../engine/iso";
import { store, useUI } from "../state/store";
import { dpad, worldBus } from "../state/worldBus";
import { STATUS_LABEL } from "../data/content";
import { PROP_CATALOG } from "../data/catalog";
import type { LiveAgent, LiveState, RoomEdit } from "../types";

const SPEED = 4.4; // baldosas por segundo
const AV_STYLE: AvStyle = {
  skin: "#f2c9a0",
  hair: "#33251f",
  shirt: "#e8b04b",
  pants: "#2c3550",
  shoes: "#1b2030",
  accent: "#6fe3ff"
};

const COURIER_STYLE: AvStyle = {
  skin: "#c98b62",
  hair: "#1b2030",
  shirt: "#e8b04b",
  pants: "#2b3245",
  shoes: "#1d2433",
  accent: "#6fe3ff"
};

/** Sillas libres de la sala de Agentes IA para agentes reales. */
const LIVE_SPOTS = [
  { x: 1.6, y: 6.0 },
  { x: 3.8, y: 6.0 },
  { x: 6.0, y: 6.0 },
  { x: 8.2, y: 6.0 },
  { x: 10.4, y: 6.0 },
  { x: 2.6, y: 7.8 },
  { x: 5.0, y: 7.8 },
  { x: 9.4, y: 7.8 }
];

const LIVE_LABEL: Record<LiveState, string> = {
  working: "trabajando",
  thinking: "pensando",
  idle: "esperando",
  done: "tarea completada",
  asleep: "dormido",
  offline: "desconectado"
};

const LIVE_SKIN = ["#f2c9a0", "#c98b62", "#8d5a3b", "#e0b48c"];
const LIVE_HAIR = ["#33251f", "#1b2030", "#5b3a2a", "#c9a227"];

interface AgentHit {
  id: string;
  x: number;
  y: number;
}

interface NpcHit {
  name: string;
  x: number;
  y: number;
}

interface StaticCache {
  key: string;
  canvas: HTMLCanvasElement;
}

/** Interacción contextual por sala. */
const ROOM_ACTION: Record<string, { panel: Parameters<typeof store.setPanel>[0]; hint: string }> = {
  recepcion: { panel: "camila", hint: "Hablar con Camila" },
  aprobaciones: { panel: "tareas", hint: "Revisar aprobaciones" },
  informes: { panel: "tareas", hint: "Ver informes y tareas" },
  produccion: { panel: "tareas", hint: "Ver producción" },
  inmobiliaria: { panel: "mensajes", hint: "Ver cliente" },
  restaurante: { panel: "mensajes", hint: "Ver cliente" },
  tienda: { panel: "mensajes", hint: "Ver cliente" },
  direccion: { panel: "agentes", hint: "Ver agentes" },
  agentes: { panel: "agentes", hint: "Ver agentes" },
  reuniones: { panel: "sala", hint: "Ver la sala" }
};

const STATUS_COLOR: Record<string, string> = {
  trabajando: "#4fc27a",
  pensando: "#4aa3e8",
  reunion: "#b58cf0",
  esperando: "#e8b04b",
  aprobacion: "#e86a4b",
  completado: "#4ad6c2"
};

/* ---------------- interacción con muebles ---------------- */

const SIT_KINDS = new Set(["sofa", "armchair", "chair", "officeChair", "stool"]);
const COMPUTER_KINDS = new Set(["monitor", "laptop", "computer"]);

const INTERACT_LABEL: Record<string, string> = {
  sofa: "Sentarse",
  armchair: "Sentarse",
  chair: "Sentarse",
  officeChair: "Sentarse",
  stool: "Sentarse",
  watercooler: "Beber agua",
  lamp: "Encender / apagar",
  monitor: "Usar computadora",
  laptop: "Usar computadora",
  computer: "Usar computadora"
};

function propAction(kind: string): "sit" | "drink" | "toggle" | "computer" | null {
  if (SIT_KINDS.has(kind)) return "sit";
  if (COMPUTER_KINDS.has(kind)) return "computer";
  if (kind === "watercooler") return "drink";
  if (kind === "lamp") return "toggle";
  return null;
}

function solidAtPoint(spec: RoomSpec, x: number, y: number) {
  for (const p of spec.props) {
    const s = propSize(p);
    if (!s.solid) continue;
    if (x > p.x - 0.22 && x < p.x + s.w + 0.22 && y > p.y - 0.22 && y < p.y + s.d + 0.22) {
      return true;
    }
  }
  return false;
}

const SEAT_LIFT: Record<string, number> = {
  sofa: 14,
  armchair: 14,
  chair: 9,
  officeChair: 11,
  stool: 8,
  bench: 12
};

function clampToRoom(spec: RoomSpec, x: number, y: number) {
  return {
    x: Math.max(0.55, Math.min(spec.w - 0.55, x)),
    y: Math.max(0.55, Math.min(spec.h - 0.55, y))
  };
}

/** Punto libre junto al mueble al que el avatar puede caminar. */
function approachPoint(spec: RoomSpec, index: number) {
  const p = spec.props[index];
  if (!p) return null;
  const s = propSize(p);
  const cx = p.x + s.w / 2;
  const cy = p.y + s.d / 2;
  const candidates = [
    { x: cx, y: p.y + s.d + 0.62 },
    { x: p.x + s.w + 0.62, y: cy },
    { x: p.x - 0.62, y: cy },
    { x: cx, y: p.y - 0.62 }
  ];
  for (const c of candidates) {
    const q = clampToRoom(spec, c.x, c.y);
    if (!solidAtPoint(spec, q.x, q.y)) return q;
  }
  return clampToRoom(spec, cx, p.y + s.d + 0.62);
}

/** Coordenadas del asiento dentro del mueble. */
function seatPoint(spec: RoomSpec, index: number) {
  const p = spec.props[index];
  if (!p) return null;
  const s = propSize(p);
  return {
    x: p.x + s.w / 2,
    y: p.y + s.d * 0.42,
    lift: SEAT_LIFT[p.kind] ?? 12
  };
}

function propKey(roomId: string, p: { kind: string; x: number; y: number }) {
  return `${roomId}:${p.kind}:${p.x.toFixed(2)}:${p.y.toFixed(2)}`;
}

/** Mueble interactivo más cercano, para la tecla E. */
function nearestInteractable(spec: RoomSpec, x: number, y: number, radius = 1.9) {
  let best: { index: number; dist: number } | null = null;
  spec.props.forEach((p, index) => {
    if (!propAction(p.kind)) return;
    const s = propSize(p);
    const dx = Math.max(p.x - x, 0, x - (p.x + s.w));
    const dy = Math.max(p.y - y, 0, y - (p.y + s.d));
    const dist = Math.hypot(dx, dy);
    if (dist <= radius && (!best || dist < best.dist)) best = { index, dist };
  });
  return (best as { index: number; dist: number } | null)?.index ?? null;
}

/* ---------------- navegación ---------------- */

const NAV_STEP = 0.25;

function isWalkable(spec: RoomSpec, x: number, y: number) {
  if (x < 0.55 || y < 0.55 || x > spec.w - 0.55 || y > spec.h - 0.55) return false;
  return !solidAtPoint(spec, x, y);
}

/** Punto caminable más cercano a (x,y). */
function nearestWalkable(spec: RoomSpec, x: number, y: number, maxRadius = 2.5) {
  if (isWalkable(spec, x, y)) return { x, y };
  for (let r = NAV_STEP; r <= maxRadius; r += NAV_STEP) {
    for (let a = 0; a < Math.PI * 2; a += Math.PI / 12) {
      const q = { x: x + Math.cos(a) * r, y: y + Math.sin(a) * r };
      if (isWalkable(spec, q.x, q.y)) return q;
    }
  }
  return null;
}

function lineClear(spec: RoomSpec, a: { x: number; y: number }, b: { x: number; y: number }) {
  const d = Math.hypot(b.x - a.x, b.y - a.y);
  const n = Math.max(1, Math.ceil(d / 0.18));
  for (let i = 1; i <= n; i++) {
    const t = i / n;
    if (!isWalkable(spec, a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t)) return false;
  }
  return true;
}

/** A* sobre una rejilla fina + suavizado de ruta. */
function findPath(
  spec: RoomSpec,
  sx: number,
  sy: number,
  tx: number,
  ty: number
): { x: number; y: number }[] | null {
  const start = nearestWalkable(spec, sx, sy, 1);
  const goal = nearestWalkable(spec, tx, ty, 2.5);
  if (!start || !goal) return null;

  const cols = Math.ceil(spec.w / NAV_STEP) + 1;
  const rows = Math.ceil(spec.h / NAV_STEP) + 1;
  const cellX = (x: number) => Math.max(0, Math.min(cols - 1, Math.round(x / NAV_STEP)));
  const cellY = (y: number) => Math.max(0, Math.min(rows - 1, Math.round(y / NAV_STEP)));
  const key = (cx: number, cy: number) => cy * cols + cx;
  const walk = (cx: number, cy: number) => isWalkable(spec, cx * NAV_STEP, cy * NAV_STEP);

  const scx = cellX(start.x);
  const scy = cellY(start.y);
  const gcx = cellX(goal.x);
  const gcy = cellY(goal.y);
  if (!walk(gcx, gcy)) return [{ x: goal.x, y: goal.y }];

  const gScore = new Map<number, number>();
  const fScore = new Map<number, number>();
  const came = new Map<number, number>();
  const open: { cx: number; cy: number }[] = [{ cx: scx, cy: scy }];
  const closed = new Set<number>();
  const startKey = key(scx, scy);
  gScore.set(startKey, 0);
  fScore.set(startKey, Math.hypot(gcx - scx, gcy - scy));

  const dirs = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
    [1, 1],
    [1, -1],
    [-1, 1],
    [-1, -1]
  ];

  let found = false;
  while (open.length) {
    let bi = 0;
    for (let i = 1; i < open.length; i++) {
      if ((fScore.get(key(open[i].cx, open[i].cy)) ?? Infinity) <
          (fScore.get(key(open[bi].cx, open[bi].cy)) ?? Infinity)) {
        bi = i;
      }
    }
    const cur = open.splice(bi, 1)[0];
    const ck = key(cur.cx, cur.cy);
    if (closed.has(ck)) continue;
    closed.add(ck);
    if (cur.cx === gcx && cur.cy === gcy) {
      found = true;
      break;
    }
    const curG = gScore.get(ck) ?? Infinity;
    for (const [dx, dy] of dirs) {
      const nx = cur.cx + dx;
      const ny = cur.cy + dy;
      if (nx < 0 || ny < 0 || nx >= cols || ny >= rows) continue;
      if (!walk(nx, ny)) continue;
      if (dx !== 0 && dy !== 0 && (!walk(nx, cur.cy) || !walk(cur.cx, ny))) continue;
      const nk = key(nx, ny);
      if (closed.has(nk)) continue;
      const tentative = curG + (dx !== 0 && dy !== 0 ? 1.4142 : 1);
      if (tentative >= (gScore.get(nk) ?? Infinity)) continue;
      came.set(nk, ck);
      gScore.set(nk, tentative);
      const h = Math.hypot(gcx - nx, gcy - ny);
      fScore.set(nk, tentative + h);
      if (!open.some((o) => o.cx === nx && o.cy === ny)) open.push({ cx: nx, cy: ny });
    }
  }
  if (!found) return null;

  const cells: { x: number; y: number }[] = [];
  let ck = key(gcx, gcy);
  while (ck !== startKey) {
    const cx = ck % cols;
    const cy = Math.floor(ck / cols);
    cells.push({ x: cx * NAV_STEP, y: cy * NAV_STEP });
    const prev = came.get(ck);
    if (prev == null) break;
    ck = prev;
  }
  cells.reverse();
  cells.push({ x: goal.x, y: goal.y });

  // suavizado: saltar a los puntos con línea de visión libre
  const out: { x: number; y: number }[] = [];
  let cursor = { x: start.x, y: start.y };
  let i = 0;
  while (i < cells.length) {
    let j = cells.length - 1;
    while (j > i && !lineClear(spec, cursor, cells[j])) j--;
    out.push(cells[j]);
    cursor = cells[j];
    i = j + 1;
  }
  return out;
}

function statusTag(ctx: CanvasRenderingContext2D, x: number, y: number, status: string, fallback: string) {
  const labelText = (STATUS_LABEL[status] ?? status).toUpperCase();
  const w = Math.round(labelText.length * 4.6 + 16);
  r(ctx, x - w / 2 + 1, y - 7 + 1, w, 13, "rgba(6,10,16,.45)");
  r(ctx, x - w / 2, y - 7, w, 13, "rgba(10,18,28,.9)");
  r(ctx, x - w / 2, y - 7, 2, 13, STATUS_COLOR[status] ?? fallback);
  r(ctx, x - w / 2 + 5, y - 2, 4, 4, STATUS_COLOR[status] ?? fallback);
  label(ctx, labelText, x - w / 2 + 11, y + 3, { size: 9, color: "#dcecff" });
}

function clickableWall(v: View, room: RoomSpec, sx: number, sy: number) {
  for (const d of room.decor) {
    if (d.kind !== "elevator" && d.kind !== "door") continue;
    const b = wallDecorBBox(v, d);
    if (sx >= b.x0 && sx <= b.x1 && sy >= b.y0 && sy <= b.y1) return d.kind;
  }
  return null;
}

/** Aplica la edición guardada encima de la sala original. */
function withEdit(spec: RoomSpec, edit?: RoomEdit): RoomSpec {
  if (!edit) return spec;
  return {
    ...spec,
    props: edit.props,
    floorPaint: edit.floorPaint,
    walls: edit.walls
  };
}

/** Devuelve el índice del mueble bajo el puntero, del más cercano al más lejano. */
function propIndexAt(spec: RoomSpec, v: View, sx: number, sy: number): number | null {
  const order = spec.props
    .map((p, i) => ({ p, i }))
    .filter((x) => x.p.kind !== "rug")
    .sort((a, b) => propDepth(b.p) - propDepth(a.p));
  for (const { p, i } of order) {
    const b = propBBox(v, p);
    if (sx >= b.x0 && sx <= b.x1 && sy >= b.y0 && sy <= b.y1) return i;
  }
  for (let i = spec.props.length - 1; i >= 0; i--) {
    if (spec.props[i].kind !== "rug") continue;
    const b = propBBox(v, spec.props[i]);
    if (sx >= b.x0 && sx <= b.x1 && sy >= b.y0 && sy <= b.y1) return i;
  }
  return null;
}

export default function GameCanvas() {
  const ui = useUI();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const cache = useRef<StaticCache | null>(null);
  const av = useRef({ x: 7.2, y: 7.8, dir: 1, moving: false, room: "recepcion" });
  const keys = useRef<Set<string>>(new Set());
  const target = useRef<{ x: number; y: number } | null>(null);
  const path = useRef<{ x: number; y: number }[]>([]);
  const mouse = useRef<{ x: number; y: number } | null>(null);
  const agentHits = useRef<AgentHit[]>([]);
  const npcHits = useRef<NpcHit[]>([]);
  const hoverAgent = useRef<string | null>(null);
  const hoverNpc = useRef<string | null>(null);
  const hoverProp = useRef<number | null>(null);
  const drag = useRef<{ index: number; dx: number; dy: number } | null>(null);
  const dragged = useRef(false);
  const hoverTile = useRef<{ x: number; y: number } | null>(null);
  const nowRef = useRef(0);
  const seated = useRef<{
    room: string;
    propIndex: number;
    x: number;
    y: number;
    lift: number;
    standX: number;
    standY: number;
  } | null>(null);
  const usingComputer = useRef<{ propIndex: number; x: number; y: number } | null>(null);
  const pending = useRef<{ kind: "sit" | "drink" | "toggle" | "computer"; propIndex: number } | null>(null);
  const drinkingUntil = useRef(0);
  const bubble = useRef<{ text: string; until: number } | null>(null);
  const lampsOff = useRef<Set<string>>(new Set());

  const room = useMemo(() => getRoom(av.current.room) ?? getRoom("recepcion")!, [ui.roomId]);

  /* ---------------- caché del escenario ---------------- */
  useEffect(() => {
    let cancelled = false;
    const build = () => {
      if (cancelled) return;
      const c = document.createElement("canvas");
      c.width = DW;
      c.height = DH;
      const g = c.getContext("2d");
      if (!g) return;
      g.imageSmoothingEnabled = false;
      const v = makeView(room.w, room.h);
      const edit = store.get().roomEdits[room.id];
      const floorPaint = edit?.floorPaint ?? room.floorPaint;
      const walls = edit?.walls ?? room.walls;
      paintBackdrop(g);
      paintFloor(g, v, floorPaint);
      paintWallShadow(g, v);
      paintWalls(g, v, walls);

      // luz ambiental del suelo
      for (const l of room.lights ?? []) {
        const p = P(v, l.x, l.y);
        const grd = g.createRadialGradient(p.x, p.y, 2, p.x, p.y, l.rx);
        grd.addColorStop(0, `rgba(${l.color},${l.alpha})`);
        grd.addColorStop(0.55, `rgba(${l.color},${l.alpha * 0.4})`);
        grd.addColorStop(1, `rgba(${l.color},0)`);
        g.save();
        g.translate(p.x, p.y);
        g.scale(1, l.ry / l.rx);
        g.fillStyle = grd;
        g.beginPath();
        g.arc(0, 0, l.rx, 0, Math.PI * 2);
        g.fill();
        g.restore();
      }

      // paredes decoradas
      for (const d of room.decor) paintWallDecor(g, v, d, 0);

      cache.current = { key: `${room.id}:${ui.styleRev}`, canvas: c };
    };
    if (document.fonts?.ready) document.fonts.ready.then(build);
    else build();
    return () => {
      cancelled = true;
    };
  }, [room.id, ui.styleRev]);

  /* ---------------- chat de sala ---------------- */
  useEffect(() => {
    return worldBus.onChat((text) => {
      drinkingUntil.current = 0;
      bubble.current = { text, until: Date.now() + 6000 };
    });
  }, []);

  /* ---------------- viajes ---------------- */
  useEffect(() => {
    return worldBus.onTravel((roomId) => {      const spec = getRoom(roomId);
      if (!spec) {
        store.toast("Esa sala todavía no está construida.", "warn");
        return;
      }
      if (store.get().editMode) store.endEdit(true);
      av.current.room = spec.id;
      av.current.x = spec.spawn.x;
      av.current.y = spec.spawn.y;
      av.current.moving = false;
      target.current = null;
      path.current = [];
      seated.current = null;
      usingComputer.current = null;
      pending.current = null;
      store.set({ floor: spec.floor, roomId: spec.id, panel: null });
      store.toast(`Has entrado en ${spec.name}`, "ok");
    });
  }, []);

  /* ---------------- teclado ---------------- */
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (
        t &&
        (t.tagName === "INPUT" ||
          t.tagName === "TEXTAREA" ||
          t.tagName === "SELECT" ||
          t.isContentEditable)
      ) {
        return;
      }
      const k = e.key.toLowerCase();
      if (store.get().editMode) {
        if (
          ["arrowup", "arrowdown", "arrowleft", "arrowright", "delete", "backspace", " "].includes(k)
        ) {
          e.preventDefault();
        }
        const sel = store.get().selectedProp;
        if (k === "delete" || k === "backspace") {
          if (sel != null) store.removeProp(sel);
          return;
        }
        if (k === "r" && sel != null) {
          store.rotateProp(sel);
          return;
        }
        if (k === "escape") {
          if (store.get().placeKind) store.setPlaceKind(null);
          else store.selectProp(null);
          return;
        }
        if (sel != null) {
          const step = e.shiftKey ? 1 : 0.25;
          if (k === "arrowup") return store.nudgeProp(sel, 0, -step);
          if (k === "arrowdown") return store.nudgeProp(sel, 0, step);
          if (k === "arrowleft") return store.nudgeProp(sel, -step, 0);
          if (k === "arrowright") return store.nudgeProp(sel, step, 0);
        }
        return;
      }
      if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(k)) e.preventDefault();
      keys.current.add(k);
      if (["w", "a", "s", "d", "arrowup", "arrowdown", "arrowleft", "arrowright"].includes(k)) {
        target.current = null;
        path.current = [];
      }
      if (k === "escape") store.setPanel(null);
      if (k === "e") interact();
      if (k === "p") store.setPanel(store.get().panel === "pisos" ? null : "pisos");
    };
    const up = (e: KeyboardEvent) => keys.current.delete(e.key.toLowerCase());
    const blur = () => keys.current.clear();
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", blur);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", blur);
    };
  }, [room.id]);

  function interact() {
    if (store.get().editMode) return;
    const a = av.current;
    const base = getRoom(a.room);
    if (!base) return;
    const spec = withEdit(base, store.get().roomEdits[base.id]);
    const near = nearestInteractable(spec, a.x, a.y);
    if (near != null) {
      startInteract(near);
      return;
    }
    const act = ROOM_ACTION[spec.id] ?? { panel: "sala" as const, hint: "Ver la sala" };
    store.setPanel(act.panel);
  }

  function standUp() {
    const s = seated.current;
    if (!s) return;
    seated.current = null;
    av.current.x = s.standX;
    av.current.y = s.standY;
    usingComputer.current = null;
  }

  function startInteract(index: number) {
    if (store.get().editMode) return;
    const base = getRoom(av.current.room);
    if (!base) return;
    const spec = withEdit(base, store.get().roomEdits[base.id]);
    const prop = spec.props[index];
    if (!prop) return;
    const act = propAction(prop.kind);
    if (!act) return;
    standUp();
    const ap = approachPoint(spec, index);
    if (!ap) return;
    pending.current = { kind: act, propIndex: index };
    target.current = ap;
    path.current = findPath(spec, av.current.x, av.current.y, ap.x, ap.y) ?? [ap];
    store.setPanel(null);
  }

  const view = (spec: RoomSpec) => makeView(spec.w, spec.h);

  /* ---------------- bucle ---------------- */
  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;
    av.current.room = room.id;
    if (!av.current.x || !av.current.y) {
      av.current.x = room.spawn.x;
      av.current.y = room.spawn.y;
    }
    const s0 = store.get();
    if (s0.roomId !== room.id || s0.floor !== room.floor) {
      store.set({ roomId: room.id, floor: room.floor });
    }

    let raf = 0;
    let last = performance.now();

    const solidAt = (spec: RoomSpec, x: number, y: number) => solidAtPoint(spec, x, y);

    const resolvePending = (spec: RoomSpec, a: typeof av.current) => {
      const pd = pending.current;
      if (!pd) return;
      pending.current = null;
      const prop = spec.props[pd.propIndex];
      if (!prop) return;
      const nowMs = Date.now();
      if (pd.kind === "sit") {
        const seat = seatPoint(spec, pd.propIndex);
        const ap = approachPoint(spec, pd.propIndex) ?? { x: a.x, y: a.y };
        if (!seat) return;
        seated.current = {
          room: spec.id,
          propIndex: pd.propIndex,
          x: seat.x,
          y: seat.y,
          lift: seat.lift,
          standX: ap.x,
          standY: ap.y
        };
        a.dir = 1;
        a.moving = false;
      } else if (pd.kind === "computer") {
        const seat = seatPoint(spec, pd.propIndex);
        const ap = approachPoint(spec, pd.propIndex) ?? { x: a.x, y: a.y };
        if (!seat) return;
        usingComputer.current = {
          propIndex: pd.propIndex,
          x: seat.x,
          y: seat.y
        };
        a.dir = 1;
        a.moving = false;
      } else if (pd.kind === "drink") {
        drinkingUntil.current = nowMs + 2600;
        bubble.current = null;
      } else {
        const key = propKey(spec.id, prop);
        if (lampsOff.current.has(key)) lampsOff.current.delete(key);
        else lampsOff.current.add(key);
        bubble.current = {
          text: lampsOff.current.has(key) ? "Apagada" : "Encendida",
          until: nowMs + 1300
        };
      }
    };

    const update = (dt: number) => {
      const a = av.current;
      const base = getRoom(a.room);
      if (!base) return;
      const spec = withEdit(base, store.get().roomEdits[base.id]);
      if (store.get().editMode) {
        standUp();
        pending.current = null;
        a.moving = false;
        return;
      }
      const k = keys.current;
      const wantsMove =
        k.has("a") ||
        k.has("d") ||
        k.has("w") ||
        k.has("s") ||
        k.has("arrowleft") ||
        k.has("arrowright") ||
        k.has("arrowup") ||
        k.has("arrowdown") ||
        dpad.left ||
        dpad.right ||
        dpad.up ||
        dpad.down;
      if (seated.current || usingComputer.current) {
        if (!wantsMove) {
          a.moving = false;
          return;
        }
        standUp();
      }
      let dx = 0;
      let dy = 0;
      if (k.has("a") || k.has("arrowleft") || dpad.left) {
        dx -= 1;
        dy += 1;
      }
      if (k.has("d") || k.has("arrowright") || dpad.right) {
        dx += 1;
        dy -= 1;
      }
      if (k.has("w") || k.has("arrowup") || dpad.up) {
        dx -= 1;
        dy -= 1;
      }
      if (k.has("s") || k.has("arrowdown") || dpad.down) {
        dx += 1;
        dy += 1;
      }

      let moving = false;
      if (dx || dy) {
        pending.current = null;
        target.current = null;
        path.current = [];
        const len = Math.hypot(dx, dy) || 1;
        const nx = (dx / len) * SPEED * dt;
        const ny = (dy / len) * SPEED * dt;
        tryMove(spec, nx, ny);
        if (Math.abs(nx - ny) > 0.001) a.dir = nx - ny > 0 ? 1 : -1;
        moving = true;
      } else if (path.current.length) {
        const wp = path.current[0];
        const tx = wp.x - a.x;
        const ty = wp.y - a.y;
        const dist = Math.hypot(tx, ty);
        if (dist > 0.1) {
          const step = Math.min(dist, SPEED * dt);
          const nx = (tx / dist) * step;
          const ny = (ty / dist) * step;
          if (!tryMove(spec, nx, ny)) {
            const goal = target.current;
            const retry = goal ? findPath(spec, a.x, a.y, goal.x, goal.y) : null;
            if (retry && retry.length) {
              path.current = retry;
            } else {
              path.current = [];
              target.current = null;
              pending.current = null;
            }
          } else {
            if (Math.abs(nx - ny) > 0.0005) a.dir = nx - ny > 0 ? 1 : -1;
            moving = true;
          }
        } else {
          path.current.shift();
          if (!path.current.length) {
            target.current = null;
            resolvePending(spec, a);
          } else {
            moving = true;
          }
        }
      } else if (pending.current) {
        target.current = null;
        resolvePending(spec, a);
      }
      a.moving = moving;
    };

    const tryMove = (spec: RoomSpec, dx: number, dy: number) => {
      const a = av.current;
      const nx = Math.max(0.55, Math.min(spec.w - 0.55, a.x + dx));
      const ny = Math.max(0.55, Math.min(spec.h - 0.55, a.y + dy));
      let moved = false;
      if (!solidAt(spec, nx, a.y)) {
        a.x = nx;
        moved = true;
      }
      if (!solidAt(spec, a.x, ny)) {
        a.y = ny;
        moved = true;
      }
      return moved;
    };

    const render = (now: number) => {
      ctx.clearRect(0, 0, DW, DH);
      const baseSpec = getRoom(av.current.room);
      if (!baseSpec) return;
      const spec = withEdit(baseSpec, store.get().roomEdits[baseSpec.id]);
      const v = view(spec);
      const cached = cache.current;
      if (cached && cached.key === `${spec.id}:${store.get().styleRev}`) ctx.drawImage(cached.canvas, 0, 0);
      else {
        r(ctx, 0, 0, DW, DH, "#0d1624");
        label(ctx, "Cargando escena…", DW / 2, DH / 2, {
          size: 14,
          color: "#6fe3ff",
          align: "center"
        });
      }

      // resaltado de baldosa bajo el cursor
      if (hoverTile.current) {
        const t = tilePoly(v, hoverTile.current.x, hoverTile.current.y);
        ctx.save();
        ctx.globalAlpha = 0.2;
        poly(ctx, t, "#ffffff");
        ctx.globalAlpha = 0.55;
        polyLine(ctx, t, "rgba(255,255,255,.4)", 1);
        ctx.restore();
      }

      // posiciones de agentes en esta sala
      const agentsHere = store.get().agents.filter((ag) => ag.roomId === spec.id);
      const spots = spec.agentSpots ?? [];
      const positioned = agentsHere.map((ag, i) => {
        const spot = spots.find((s) => s.id === ag.id) ?? { x: 2.4 + i * 2.4, y: 4.2 };
        return { ag, spot, p: P(v, spot.x, spot.y) };
      });
      const nowEpoch = Date.now();
      const allLive = store.get().liveAgents;
      const usedSpots = new Set<number>();
      const spotOf = new Map<string, (typeof LIVE_SPOTS)[number]>();
      for (const ag of allLive) {
        const h = [...ag.id].reduce((n, c) => n + c.charCodeAt(0), 0);
        let idx = h % LIVE_SPOTS.length;
        let guard = 0;
        while (usedSpots.has(idx) && guard < LIVE_SPOTS.length) {
          idx = (idx + 1) % LIVE_SPOTS.length;
          guard += 1;
        }
        usedSpots.add(idx);
        spotOf.set(ag.id, LIVE_SPOTS[idx]);
      }
      const liveHere =
        spec.id === "agentes" ? allLive.filter((a) => a.presence !== "offline") : [];
      const livePositioned = liveHere.map((ag) => {
        const spot = spotOf.get(ag.id) ?? LIVE_SPOTS[0];
        const age = nowEpoch - ag.firstSeen;
        const k = Math.max(0, Math.min(1, age / 1400));
        const from = { x: 6.5, y: 7.4 };
        const pos = {
          x: from.x + (spot.x - from.x) * k,
          y: from.y + (spot.y - from.y) * k
        };
        return { ag, spot, p: P(v, pos.x, pos.y), pos };
      });
      agentHits.current = [
        ...positioned.map((x) => ({ id: x.ag.id, x: x.p.x, y: x.p.y })),
        ...livePositioned.map((x) => ({ id: `live:${x.ag.id}`, x: x.p.x, y: x.p.y }))
      ];

      type Item =
        | { depth: number; kind: "prop"; p: (typeof spec.props)[number]; index: number }
        | { depth: number; kind: "avatar" }
        | { depth: number; kind: "npc"; npc: { name: string; role: string; x: number; y: number; style: AvStyle } }
        | { depth: number; kind: "agent"; ag: (typeof agentsHere)[number]; spot: { x: number; y: number }; p: { x: number; y: number } }
        | { depth: number; kind: "live"; ag: LiveAgent; p: { x: number; y: number } }
        | { depth: number; kind: "courier"; pos: { x: number; y: number } };

      const items: Item[] = [];
      spec.props.forEach((p, index) => {
        if (p.kind === "rug") return;
        items.push({ depth: propDepth(p), kind: "prop", p, index });
      });
      const seatNow = seated.current;
      const avatarSeated = seatNow && seatNow.room === spec.id ? seatNow : null;
      items.push({
        depth: avatarSeated
          ? avatarSeated.x + avatarSeated.y + 0.25
          : av.current.x + av.current.y,
        kind: "avatar"
      });
      const npcs = spec.npcs ?? (spec.npc ? [spec.npc] : []);
      npcHits.current = npcs.map((npc) => {
        const p = P(v, npc.x, npc.y);
        return { name: npc.name, x: p.x, y: p.y };
      });
      for (const npc of npcs) {
        items.push({ depth: npc.x + npc.y, kind: "npc", npc });
      }
      for (const it of positioned) {
        items.push({ depth: it.spot.x + it.spot.y, kind: "agent", ag: it.ag, spot: it.spot, p: it.p });
      }
      for (const it of livePositioned) {
        items.push({ depth: it.pos.x + it.pos.y, kind: "live", ag: it.ag, p: it.p });
      }

      // mensajero de Camila: recorre la recepción hasta el ascensor y vuelve
      const courier = store.get().courier;
      if (
        courier &&
        spec.id === "recepcion" &&
        (courier.phase === "pickup" || courier.phase === "returning")
      ) {
        const t = Math.max(0, Math.min(1, (Date.now() - courier.startedAt) / 2600));
        const k = courier.phase === "pickup" ? t : 1 - t;
        const from = { x: 9.6, y: 2.9 };
        const to = { x: 2.2, y: 3.9 };
        const pos = {
          x: from.x + (to.x - from.x) * k,
          y: from.y + (to.y - from.y) * k
        };
        items.push({ depth: pos.x + pos.y, kind: "courier", pos });
      }

      items.sort((a, b) => a.depth - b.depth);

      // alfombras primero: son la base del suelo
      spec.props.forEach((p) => {
        if (p.kind !== "rug") return;
        paintProp(ctx, v, p, now, true);
      });

      for (const it of items) {
        if (it.kind === "prop") {
          const lit = it.p.kind === "lamp" ? !lampsOff.current.has(propKey(spec.id, it.p)) : true;
          paintProp(ctx, v, it.p, now, lit);
        } else if (it.kind === "npc") {
          const npc = it.npc;
          const p = P(v, npc.x, npc.y);
          const isCamila = npc.name === "Camila";
          const frame = isCamila ? 0 : Math.floor(now / 260 + npc.x) % 4;
          drawHabbo(ctx, p.x, p.y, npc.style, frame, false, 1.08);

          if (isCamila) {
            // aura y globo de "te estoy esperando"
            ctx.save();
            ctx.globalAlpha = 0.24 + Math.sin(now / 420) * 0.08;
            ctx.strokeStyle = "#e8b04b";
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.ellipse(p.x, p.y - 1, 14, 5, 0, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();

            const bob = Math.sin(now / 380) * 2;
            r(ctx, p.x - 13, p.y - 94 + bob, 26, 15, "#0e1826");
            r(ctx, p.x - 13, p.y - 94 + bob, 26, 1, "#e8b04b");
            for (let i = 0; i < 3; i++) {
              r(ctx, p.x - 8 + i * 6, p.y - 88 + bob, 3, 3, "#e8b04b");
            }

            nameTag(ctx, p.x, p.y - 68, "CAMILA", "#e8b04b");
            const role = "ASISTENTE PERSONAL";
            const rw = Math.round(role.length * 4.7 + 12);
            r(ctx, p.x - rw / 2, p.y - 57, rw, 12, "rgba(10,18,28,.92)");
            r(ctx, p.x - rw / 2, p.y - 57, 2, 12, "#e8b04b");
            label(ctx, role, p.x - rw / 2 + 6, p.y - 48, {
              size: 8,
              color: "#ffe6a8"
            });

            if (hoverNpc.current === npc.name) {
              ctx.save();
              ctx.globalAlpha = 0.4;
              ctx.strokeStyle = "#e8b04b";
              ctx.beginPath();
              ctx.ellipse(p.x, p.y - 1, 18, 6, 0, 0, Math.PI * 2);
              ctx.stroke();
              ctx.restore();
            }
          } else {
            nameTag(ctx, p.x, p.y - 58, npc.name.toUpperCase(), "#8fd8f0");
          }
        } else if (it.kind === "courier") {
          const p = P(v, it.pos.x, it.pos.y);
          drawHabbo(ctx, p.x, p.y, COURIER_STYLE, Math.floor(now / 120) % 4, false, 1.04);
          const bob = Math.sin(now / 200) * 1.5;
          // sobre flotante
          r(ctx, p.x - 7, p.y - 74 + bob, 14, 10, "#f2f8ff");
          r(ctx, p.x - 7, p.y - 74 + bob, 14, 1, "#6fe3ff");
          r(ctx, p.x - 4, p.y - 71 + bob, 1, 1, "#6b7f95");
          r(ctx, p.x + 4, p.y - 71 + bob, 1, 1, "#6b7f95");
          r(ctx, p.x - 1, p.y - 69 + bob, 2, 1, "#6b7f95");
          nameTag(ctx, p.x, p.y - 54, "MENSAJERO", "#6fe3ff");
        } else if (it.kind === "live") {
          const { ag, p } = it;
          const h = [...ag.id].reduce((n, c) => n + c.charCodeAt(0), 0);
          const walking = Date.now() - ag.firstSeen < 1400;
          const bob =
            ag.state === "working" && !walking
              ? Math.sin(now / 460 + p.x) * 0.8
              : 0;
          drawHabbo(
            ctx,
            p.x,
            p.y + bob,
            {
              skin: LIVE_SKIN[h % LIVE_SKIN.length],
              hair: LIVE_HAIR[h % LIVE_HAIR.length],
              shirt: ag.color,
              pants: "#2a3145",
              accent: "#eafcff"
            },
            walking || ag.state === "working" ? Math.floor(now / 180) % 4 : 0,
            false,
            1.06
          );
          if (hoverAgent.current === `live:${ag.id}`) {
            ctx.save();
            ctx.globalAlpha = 0.45;
            ctx.strokeStyle = ag.color;
            ctx.beginPath();
            ctx.ellipse(p.x, p.y - 2, 15, 5, 0, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
          }
          if (ag.state === "working") {
            ctx.save();
            ctx.globalAlpha = 0.25 + Math.sin(now / 380) * 0.1;
            ctx.strokeStyle = ag.color;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.ellipse(p.x, p.y - 1, 12, 4, 0, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
          }
          nameTag(ctx, p.x, p.y - 58, ag.name.toUpperCase(), ag.color);
          if (hoverAgent.current === `live:${ag.id}`) {
            const line1 = (LIVE_LABEL[ag.state] ?? ag.state).toUpperCase();
            const line2 = ag.task
              ? ag.task.length > 34
                ? `${ag.task.slice(0, 33)}…`
                : ag.task
              : ag.role;
            const tw = Math.round(Math.max(line1.length * 4.8, line2.length * 5.2) + 16);
            const bx = p.x - tw / 2;
            const by = p.y - 104;
            r(ctx, bx + 1, by + 1, tw, 28, "rgba(6,10,16,.5)");
            r(ctx, bx, by, tw, 28, "#0d1623");
            r(ctx, bx, by, 2, 28, ag.color);
            label(ctx, line1, bx + 8, by + 9, { size: 8, color: ag.color });
            label(ctx, line2, bx + 8, by + 21, { size: 9, color: "#cfeaff" });
          }
        } else if (it.kind === "agent") {
          const { ag, p } = it;
          const bob = ag.status === "trabajando" ? Math.sin(now / 520 + p.x) * 0.7 : 0;
          drawHabbo(
            ctx,
            p.x,
            p.y + bob,
            {
              skin: ag.skin,
              hair: ag.hair,
              shirt: ag.shirt,
              pants: "#2a3145",
              accent: ag.accent
            },
            ag.status === "trabajando" ? Math.floor(now / 240) % 4 : 0,
            false,
            1.06
          );
          if (hoverAgent.current === ag.id) {
            ctx.save();
            ctx.globalAlpha = 0.3;
            ctx.strokeStyle = "#6fe3ff";
            ctx.beginPath();
            ctx.ellipse(p.x, p.y - 2, 15, 5, 0, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
          }
          nameTag(ctx, p.x, p.y - 58, ag.name.toUpperCase(), ag.accent);
          statusTag(ctx, p.x, p.y - 76, ag.status, ag.accent);
        } else {
          const a = av.current;
          const usingNow = usingComputer.current;
          if (avatarSeated) {
            const p = P(v, avatarSeated.x, avatarSeated.y);
            drawHabboSit(ctx, p.x, p.y - avatarSeated.lift, AV_STYLE, false, 1.1);
            ctx.save();
            ctx.globalAlpha = 0.3;
            ctx.strokeStyle = "#6fe3ff";
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.ellipse(p.x, p.y - avatarSeated.lift + 1, 11, 3.6, 0, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
            nameTag(ctx, p.x, p.y - avatarSeated.lift - 46, "TÚ", "#6fe3ff");
          } else if (usingNow) {
            const prop = spec.props[usingNow.propIndex];
            const p = P(v, usingNow.x, usingNow.y);
            // avatar sentado frente a la computadora (usando silla de oficina)
            drawHabboSit(ctx, p.x, p.y - 11, AV_STYLE, false, 1.1);
            // manos sobre el teclado (animación de escribir)
            const type = Math.floor(now / 200) % 2;
            ctx.save();
            ctx.translate(p.x, p.y - 11);
            ctx.scale(1.1, 1.1);
            r(ctx, -4, -2, 3, 3, AV_STYLE.skin);
            r(ctx, 1, -2, 3, 3, AV_STYLE.skin);
            r(ctx, -3, -5, 2, 2, "#e8b04b"); // teclado brillo
            r(ctx, 1, -5, 2, 2, "#e8b04b");
            if (type === 0) {
              r(ctx, -3, -6, 1, 1, "#ffffff");
              r(ctx, 2, -6, 1, 1, "#ffffff");
            } else {
              r(ctx, -2, -6, 1, 1, "#ffffff");
              r(ctx, 3, -6, 1, 1, "#ffffff");
            }
            ctx.restore();
            ctx.save();
            ctx.globalAlpha = 0.3;
            ctx.strokeStyle = "#6fe3ff";
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.ellipse(p.x, p.y - 8, 11, 3.6, 0, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
            nameTag(ctx, p.x, p.y - 56, "TÚ", "#6fe3ff");
            // burbuja de escritura
            const say = type === 0 ? "Escribiendo…" : "Enviando…";
            const tw = Math.round(say.length * 5.6 + 18);
            r(ctx, p.x - tw / 2 + 1, p.y - 74 + 1, tw, 20, "rgba(6,10,16,.45)");
            r(ctx, p.x - tw / 2, p.y - 74, tw, 20, "#f2f8ff");
            r(ctx, p.x - tw / 2, p.y - 74, 2, 20, "#e8b04b");
            label(ctx, say, p.x - tw / 2 + 9, p.y - 60, { size: 11, color: "#16283a" });
          } else {
            const p = P(v, a.x, a.y);
            const frame = a.moving ? Math.floor(now / 130) % 4 : 0;
            drawHabbo(ctx, p.x, p.y, AV_STYLE, frame, a.dir < 0, 1.12);
            ctx.save();
            ctx.globalAlpha = 0.35;
            ctx.strokeStyle = "#6fe3ff";
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.ellipse(p.x, p.y - 1, 10, 3.4, 0, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
            nameTag(ctx, p.x, p.y - 62, "TÚ", "#6fe3ff");
            if (Date.now() < drinkingUntil.current) {
              // vaso de agua en la mano
              r(ctx, p.x + 7, p.y - 30, 5, 7, "#e8f7ff");
              r(ctx, p.x + 8, p.y - 29, 3, 4, "#8fd8f0");
              r(ctx, p.x + 7, p.y - 31, 5, 2, "#ffffff");
              const drop = Math.floor(now / 120) % 3;
              r(ctx, p.x - 11, p.y - 26 + drop, 2, 2, "#8fd8f0");
              r(ctx, p.x - 8, p.y - 31 + drop, 2, 2, "#bfe9f7");
            }
          }
        }
      }

      // burbuja del avatar (beber, encender/apagar)
      const ms = Date.now();
      let say: string | null = null;
      if (ms < drinkingUntil.current) {
        say = drinkingUntil.current - ms > 900 ? "Glup glup…" : "¡Qué fresca!";
      } else if (bubble.current && ms < bubble.current.until) {
        say = bubble.current.text;
      }
      if (say) {
        const p = avatarSeated
          ? P(v, avatarSeated.x, avatarSeated.y)
          : P(v, av.current.x, av.current.y);
        const baseY = avatarSeated ? p.y - avatarSeated.lift - 56 : p.y - 68;
        const tw = Math.min(190, Math.round(say.length * 5.6 + 18));
        r(ctx, p.x - tw / 2 + 1, baseY + 1, tw, 20, "rgba(6,10,16,.45)");
        r(ctx, p.x - tw / 2, baseY, tw, 20, "#f2f8ff");
        r(ctx, p.x - tw / 2, baseY, 2, 20, "#6fe3ff");
        label(ctx, say, p.x - tw / 2 + 9, baseY + 14, { size: 11, color: "#16283a" });
        r(ctx, p.x - 3, baseY + 20, 6, 3, "#f2f8ff");
        r(ctx, p.x - 1, baseY + 23, 2, 2, "#f2f8ff");
      }

      // etiqueta del mueble interactivo bajo el cursor
      if (!store.get().editMode) {
        const hp = hoverProp.current;
        const prop = hp != null ? spec.props[hp] : null;
        const action = prop ? INTERACT_LABEL[prop.kind] : null;
        if (prop && action) {
          const b = propBBox(v, prop);
          const text = action.toUpperCase();
          const tw = Math.round(text.length * 5 + 16);
          const bx = Math.round((b.x0 + b.x1) / 2 - tw / 2);
          const by = Math.max(8, b.y0 - 20);
          r(ctx, bx + 1, by + 1, tw, 16, "rgba(6,10,16,.5)");
          r(ctx, bx, by, tw, 16, "#0d1623");
          r(ctx, bx, by, 2, 16, "#e8b04b");
          label(ctx, text, bx + 8, by + 12, { size: 9, color: "#ffe6a8" });
        }
      }

      // editor: previsualización del mueble a colocar
      const placeKind = store.get().placeKind;
      if (store.get().editMode && placeKind && mouse.current) {
        const w = screenToWorld(v, mouse.current.x, mouse.current.y);
        if (w.x > 0 && w.y > 0 && w.x < spec.w && w.y < spec.h) {
          const s = propSize({ kind: placeKind, x: 0, y: 0 });
          const gx = Math.max(0.15, Math.min(spec.w - s.w - 0.15, w.x - s.w / 2));
          const gy = Math.max(0.15, Math.min(spec.h - s.d - 0.15, w.y - s.d / 2));
          const pts = tilePoly(v, gx, gy, s.w, s.d);
          ctx.save();
          ctx.globalAlpha = 0.2;
          poly(ctx, pts, "#6fe3ff");
          ctx.globalAlpha = 1;
          polyLine(ctx, pts, "#6fe3ff", 1);
          ctx.restore();
        }
      }

      // editor: resaltar mueble seleccionado o bajo el cursor
      if (store.get().editMode) {
        const sel = store.get().selectedProp;
        const mark = sel ?? hoverProp.current;
        if (mark != null && spec.props[mark]) {
          const b = propBBox(v, spec.props[mark]);
          ctx.save();
          ctx.setLineDash([4, 3]);
          ctx.strokeStyle = sel != null && mark === sel ? "#e8b04b" : "#6fe3ff";
          ctx.lineWidth = 1;
          ctx.strokeRect(b.x0 - 1, b.y0 - 1, b.x1 - b.x0 + 2, b.y1 - b.y0 + 2);
          ctx.restore();
        }
      }

      // marcador de destino
      if (target.current) {
        const p = P(v, target.current.x, target.current.y);
        const wob = 1 + Math.sin(now / 160) * 0.12;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.scale(wob, wob * 0.55);
        ctx.strokeStyle = "#6fe3ff";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(0, 0, 9, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // tarjeta de sala
      r(ctx, 14, 14, 184, 34, "rgba(8,15,25,.82)");
      r(ctx, 14, 14, 3, 34, spec.accent);
      label(ctx, spec.name.toUpperCase(), 25, 30, {
        size: 10,
        color: "#f2f8ff",
        font: '"Press Start 2P", monospace'
      });
      label(ctx, `PISO ${spec.floor + 1} · ${spec.w}×${spec.h}`, 25, 42, {
        size: 11,
        color: "#8fd8f0"
      });

      // pista de interacción
      const act = ROOM_ACTION[spec.id];
      if (act) {
        const text = `E · ${act.hint.toUpperCase()}`;
        const w = text.length * 6 + 20;
        const px = DW - w - 14;
        r(ctx, px, DH - 38, w, 22, "rgba(8,15,25,.86)");
        r(ctx, px, DH - 38, 3, 22, spec.accent);
        label(ctx, text, px + 10, DH - 23, { size: 12, color: "#cfeaff" });
      }

      // viñeta
      const grd = ctx.createLinearGradient(0, 0, 0, DH);
      grd.addColorStop(0, "rgba(6,10,18,.16)");
      grd.addColorStop(0.4, "rgba(6,10,18,0)");
      grd.addColorStop(1, "rgba(6,10,18,.3)");
      ctx.fillStyle = grd;
      ctx.fillRect(0, 0, DW, DH);
    };

    const publishDebug = () => {
      if (!import.meta.env.DEV) return;
      const snap = {
        av: { ...av.current },
        seated: seated.current,
        pending: pending.current,
        target: target.current,
        path: path.current,
        lampsOff: [...lampsOff.current],
        drinking: Date.now() < drinkingUntil.current
      };
      (window as unknown as { __pw?: unknown }).__pw = snap;
      document.documentElement.dataset.pw = JSON.stringify(snap);
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      nowRef.current = now;
      update(dt);
      render(now);
      publishDebug();
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    if (import.meta.env.DEV) {
      const stepHandler = (e: Event) => {
        const dt = Number((e as CustomEvent).detail) || 0.1;
        update(dt);
        render(performance.now());
        publishDebug();
      };
      document.addEventListener("pw-step", stepHandler);
      (window as unknown as { __pwStep?: (dt?: number) => void }).__pwStep = (dt = 0.1) => {
        update(dt);
        render(performance.now());
        publishDebug();
      };
      return () => {
        cancelAnimationFrame(raf);
        document.removeEventListener("pw-step", stepHandler);
      };
    }
    return () => cancelAnimationFrame(raf);
  }, [room.id]);

  /* ---------------- puntero ---------------- */
  const toCanvas = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const cv = canvasRef.current;
    if (!cv) return { x: 0, y: 0 };
    const rect = cv.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * DW,
      y: ((e.clientY - rect.top) / rect.height) * DH
    };
  };

  const onMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const p = toCanvas(e);
    mouse.current = p;
    const base = getRoom(av.current.room);
    if (!base) return;
    const spec = withEdit(base, store.get().roomEdits[base.id]);
    const v = view(spec);
    const w = screenToWorld(v, p.x, p.y);
    const tx = Math.floor(w.x);
    const ty = Math.floor(w.y);
    hoverTile.current = tx >= 0 && ty >= 0 && tx < spec.w && ty < spec.h ? { x: tx, y: ty } : null;
    const cv = canvasRef.current;

    if (store.get().editMode) {
      if (drag.current) moveDrag(spec, v, p);
      hoverProp.current = propIndexAt(spec, v, p.x, p.y);
      if (cv) {
        cv.style.cursor = drag.current
          ? "grabbing"
          : hoverProp.current != null
            ? "grab"
            : store.get().placeKind
              ? "copy"
              : "default";
      }
      return;
    }

    const near = agentHits.current.find(
      (h) => Math.abs(h.x - p.x) < 16 && p.y > h.y - 56 && p.y < h.y + 10
    );
    hoverAgent.current = near?.id ?? null;
    const nearNpc = npcHits.current.find(
      (h) =>
        h.name === "Camila" &&
        Math.abs(h.x - p.x) < 26 &&
        p.y > h.y - 100 &&
        p.y < h.y + 16
    );
    hoverNpc.current = nearNpc?.name ?? null;
    const hoveredProp = propIndexAt(spec, v, p.x, p.y);
    hoverProp.current = hoveredProp;
    const propInteract =
      hoveredProp != null && propAction(spec.props[hoveredProp]?.kind ?? "") != null;
    if (cv) {
      cv.style.cursor =
        near || nearNpc || propInteract || clickableWall(v, spec, p.x, p.y)
          ? "pointer"
          : "crosshair";
    }
  };

  const moveDrag = (spec: RoomSpec, v: View, p: { x: number; y: number }) => {
    const d = drag.current;
    if (!d) return;
    const prop = spec.props[d.index];
    if (!prop) return;
    const s = propSize(prop);
    const w = screenToWorld(v, p.x, p.y);
    const x = Math.max(0.15, Math.min(spec.w - s.w - 0.15, w.x - d.dx));
    const y = Math.max(0.15, Math.min(spec.h - s.d - 0.15, w.y - d.dy));
    store.updateProp(d.index, {
      x: Math.round(x * 4) / 4,
      y: Math.round(y * 4) / 4
    });
    dragged.current = true;
  };

  const onDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!store.get().editMode) return;
    const base = getRoom(av.current.room);
    if (!base) return;
    const spec = withEdit(base, store.get().roomEdits[base.id]);
    const v = view(spec);
    const p = toCanvas(e);
    const idx = propIndexAt(spec, v, p.x, p.y);
    if (idx == null) return;
    const w = screenToWorld(v, p.x, p.y);
    store.selectProp(idx);
    drag.current = {
      index: idx,
      dx: w.x - spec.props[idx].x,
      dy: w.y - spec.props[idx].y
    };
    dragged.current = false;
  };

  const onUp = () => {
    drag.current = null;
  };

  const onClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const p = toCanvas(e);
    const base = getRoom(av.current.room);
    if (!base) return;
    const spec = withEdit(base, store.get().roomEdits[base.id]);

    if (store.get().editMode) {
      if (dragged.current) {
        dragged.current = false;
        return;
      }
      const v = view(spec);
      const w = screenToWorld(v, p.x, p.y);
      const kind = store.get().placeKind;
      if (
        kind &&
        w.x > 0.05 &&
        w.y > 0.05 &&
        w.x < spec.w - 0.05 &&
        w.y < spec.h - 0.05
      ) {
        store.addProp(kind, w.x, w.y);
        return;
      }
      store.selectProp(propIndexAt(spec, v, p.x, p.y));
      return;
    }

    const v = view(spec);
    const propIdx = propIndexAt(spec, v, p.x, p.y);
    if (
      propIdx != null &&
      seated.current &&
      seated.current.room === spec.id &&
      seated.current.propIndex === propIdx
    ) {
      standUp();
      return;
    }
    if (usingComputer.current && usingComputer.current.propIndex === propIdx) {
      standUp();
      return;
    }

    const nearNpc = npcHits.current.find(
      (h) =>
        h.name === "Camila" &&
        Math.abs(h.x - p.x) < 26 &&
        p.y > h.y - 100 &&
        p.y < h.y + 16
    );
    if (nearNpc) {
      standUp();
      store.setPanel("camila");
      return;
    }
    const near = agentHits.current.find(
      (h) => Math.abs(h.x - p.x) < 16 && p.y > h.y - 56 && p.y < h.y + 10
    );
    if (near) {
      standUp();
      if (near.id.startsWith("live:")) {
        store.selectLive(near.id.slice(5));
        store.setPanel("agentes");
      } else {
        store.selectAgent(near.id);
        store.setPanel("agentes");
      }
      return;
    }
    const wallHit = clickableWall(v, spec, p.x, p.y);
    if (wallHit === "elevator") {
      standUp();
      store.setPanel("pisos");
      return;
    }
    if (wallHit === "door") {
      standUp();
      store.setPanel("pisos");
      return;
    }
    if (propIdx != null && propAction(spec.props[propIdx]?.kind ?? "")) {
      startInteract(propIdx);
      return;
    }
    standUp();
    pending.current = null;
    const w = screenToWorld(v, p.x, p.y);
    if (w.x < 0.4 || w.y < 0.4 || w.x > spec.w - 0.4 || w.y > spec.h - 0.4) return;
    const dest = nearestWalkable(spec, w.x, w.y, 2.5);
    if (!dest) return;
    target.current = dest;
    path.current = findPath(spec, av.current.x, av.current.y, dest.x, dest.y) ?? [dest];
    store.setPanel(null);
  };

  return (
    <canvas
      ref={canvasRef}
      className="game-canvas"
      width={DW}
      height={DH}
      onMouseMove={onMove}
      onMouseDown={onDown}
      onMouseUp={onUp}
      onMouseLeave={() => {
        mouse.current = null;
        hoverTile.current = null;
        hoverAgent.current = null;
        hoverNpc.current = null;
        hoverProp.current = null;
        drag.current = null;
      }}
      onClick={onClick}
      aria-label={`Sala ${room.name} de PixelWorks`}
    />
  );
}
